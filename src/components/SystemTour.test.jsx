import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SystemTour from './SystemTour';

const system = {
  id: 'demo',
  size: [600, 200],
  nodes: [
    { id: 'a', kind: 'system', x: 20, y: 40, w: 140, title: 'Alert' },
    { id: 'b', kind: 'model', x: 230, y: 40, w: 140, title: 'Triage' },
    { id: 'c', kind: 'person', x: 440, y: 40, w: 140, title: 'Person' },
  ],
  edges: [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
  ],
};

const tour = {
  label: 'Demo walkthrough',
  note: 'An example.',
  steps: [
    { title: 'Alert fires', caption: 'Something broke.', nodes: ['a'], seconds: 2 },
    { title: 'Triage reads it', caption: 'The model reads the alert.', nodes: ['a', 'b'], edges: [['a', 'b']], seconds: 2, detail: { kind: 'log', lines: [{ tag: 'triage', text: 'checkout errors up' }] } },
    { title: 'Person decides', caption: 'A person approves.', nodes: ['c'], detail: { kind: 'checks', items: [{ ok: true, text: 'On the allowed list' }, { ok: false, text: 'Second run refused' }] } },
  ],
};

afterEach(() => {
  vi.useRealTimers();
});

describe('SystemTour', () => {
  it('starts at rest on step one with only its boxes lit', () => {
    render(<SystemTour tour={tour} system={system} />);
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Alert fires' })).toBeInTheDocument();
    expect(screen.getAllByTestId('tour-node-on')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Previous step' })).toBeDisabled();
    expect(screen.getByText('Play')).toBeInTheDocument();
  });

  it('moves forward and back by hand', () => {
    render(<SystemTour tour={tour} system={system} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    expect(screen.getAllByTestId('tour-node-on')).toHaveLength(2);
    expect(screen.getByText('checkout errors up')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous step' }));
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
  });

  it('plays through every step on its own and offers to watch again', () => {
    vi.useFakeTimers();
    render(<SystemTour tour={tour} system={system} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play the walkthrough' }));
    expect(screen.getByText('Pause')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
    expect(screen.getByText('Watch again')).toBeInTheDocument();
    expect(screen.getByText('Refused:')).toBeInTheDocument();
  });

  it('jumps to a step from the step dots', () => {
    render(<SystemTour tour={tour} system={system} />);
    fireEvent.click(screen.getByRole('button', { name: 'Step 3: Person decides' }));
    expect(screen.getByRole('heading', { name: 'Person decides' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next step' })).toBeDisabled();
  });
});
