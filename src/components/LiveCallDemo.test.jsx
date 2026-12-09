import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import LiveCallDemo from './LiveCallDemo';
import { drawOrb, ORB_STATES } from './liveCallOrb';
import { portfolioData } from '../data/portfolioData';

const study = portfolioData.caseStudies.find((item) => item.id === 'phone-support-agent');
const block = study.sections.flatMap((section) => section.blocks).find((item) => item.type === 'live-call');

// A stand in for the voice client: records the handlers so a test can play the call's events.
function fakeLine() {
  const line = { handlers: null, ended: 0 };
  line.start = vi.fn(async (agentId, handlers) => {
    line.agentId = agentId;
    line.handlers = handlers;
    return { end: async () => { line.ended += 1; }, inputLevel: () => 0.2, outputLevel: () => 0.6 };
  });
  return line;
}

async function pressCall(line) {
  render(<LiveCallDemo block={block} startCall={line.start} />);
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Call the agent' }));
  });
}

describe('the live call block', () => {
  it('sits first in the phone support agent study, with at least 15 things to try', () => {
    expect(study.sections[0].blocks[0].type).toBe('live-call');
    expect(block.agentId).toMatch(/^agent_/);
    expect(block.maxSeconds).toBe(120);
    expect(block.questions.length).toBeGreaterThanOrEqual(15);
    for (const item of block.questions) {
      expect(item.ask.length).toBeGreaterThan(0);
      expect(item.expect.length).toBeGreaterThan(0);
    }
  });

  it('shows the orders and the questions before any call, and connects nothing', () => {
    const line = fakeLine();
    render(<LiveCallDemo block={block} startCall={line.start} />);
    expect(screen.getByRole('table')).toHaveTextContent('4821');
    expect(screen.getByText(block.questions[0].ask)).toBeInTheDocument();
    expect(screen.getByText('Ready when you are')).toBeInTheDocument();
    expect(line.start).not.toHaveBeenCalled();
  });

  it('follows the call: listening, thinking with the code checks logged, then speaking', async () => {
    const line = fakeLine();
    await pressCall(line);
    expect(line.agentId).toBe(block.agentId);

    act(() => line.handlers.onConnect());
    expect(screen.getByText('Listening')).toBeInTheDocument();
    expect(screen.getByText(/2:00 left/)).toBeInTheDocument();

    act(() => line.handlers.onMessage('user', 'Where is my order 4821?'));
    expect(screen.getByText('Thinking')).toBeInTheDocument();
    expect(screen.getByText('Where is my order 4821?')).toBeInTheDocument();

    act(() => line.handlers.onToolRequest('verify'));
    expect(screen.getByText(block.toolLines.verify)).toBeInTheDocument();

    act(() => line.handlers.onModeChange('listening'));
    expect(screen.getByText('Thinking')).toBeInTheDocument();

    act(() => line.handlers.onModeChange('speaking'));
    expect(screen.getByText('Speaking')).toBeInTheDocument();
    act(() => line.handlers.onMessage('agent', 'What is the ZIP code on the order?'));
    expect(screen.getByText('What is the ZIP code on the order?')).toBeInTheDocument();

    act(() => line.handlers.onModeChange('listening'));
    expect(screen.getByText('Listening')).toBeInTheDocument();
  });

  it('hangs up when the visitor presses End call', async () => {
    const line = fakeLine();
    await pressCall(line);
    act(() => line.handlers.onConnect());
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'End call' }));
    });
    expect(line.ended).toBe(1);
    expect(screen.getByRole('button', { name: 'Call again' })).toBeInTheDocument();
  });

  it('ends the call itself when the two minutes run out', async () => {
    vi.useFakeTimers();
    try {
      const line = fakeLine();
      await pressCall(line);
      act(() => line.handlers.onConnect());
      await act(async () => {
        vi.advanceTimersByTime(120 * 1000);
      });
      expect(line.ended).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('says plainly when the line is busy or the daily calls are used up', async () => {
    const line = fakeLine();
    await pressCall(line);
    act(() => line.handlers.onDisconnect({ reason: 'error', message: 'limit' }));
    expect(screen.getByRole('status')).toHaveTextContent(block.messages.busy);
  });

  it('asks for the microphone when the browser refuses it', async () => {
    const refuse = vi.fn(async () => {
      const error = new Error('Permission denied');
      error.name = 'NotAllowedError';
      throw error;
    });
    render(<LiveCallDemo block={block} startCall={refuse} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Call the agent' }));
    });
    expect(screen.getByRole('status')).toHaveTextContent(block.messages.microphone);
  });
});

describe('the call orb', () => {
  // A canvas context that only counts what is drawn.
  function countingContext() {
    const gradient = { addColorStop: vi.fn() };
    const calls = { arc: 0 };
    const ctx = new Proxy(
      {},
      {
        get(target, name) {
          if (name in target) return target[name];
          if (name === 'createRadialGradient') return () => gradient;
          if (name === 'arc') return () => { calls.arc += 1; };
          return () => {};
        },
        set(target, name, value) {
          target[name] = value;
          return true;
        },
      },
    );
    return { ctx, calls };
  }

  it('draws every state, with orbiting points only while thinking or connecting', () => {
    const arcs = {};
    for (const state of ORB_STATES) {
      const { ctx, calls } = countingContext();
      drawOrb(ctx, { size: 220, t: 1.5, state, level: 0.5 });
      arcs[state] = calls.arc;
    }
    expect(arcs.thinking).toBe(arcs.idle + 3);
    expect(arcs.connecting).toBe(arcs.idle + 1);
    expect(arcs.listening).toBe(arcs.idle + 1);
    expect(arcs.speaking).toBe(arcs.idle);
  });
});
