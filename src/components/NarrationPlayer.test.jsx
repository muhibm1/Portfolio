// Tests the narrated walkthrough player: nothing loads or plays until the visitor taps, the
// captions move with the clip, and the caption timing helpers are correct.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import NarrationPlayer from './NarrationPlayer';
import { activeIndex, sentenceMarks } from './narrationTiming';

const narration = { clip: 'agentops', sentences: ['One short one.', 'Two is a little longer than one.', 'Three.'] };

describe('NarrationPlayer', () => {
  let created;

  beforeEach(() => {
    created = [];
    vi.stubGlobal(
      'Audio',
      class {
        constructor(src) {
          this.src = src;
          this.paused = true;
          this.duration = 60;
          this.currentTime = 0;
          this.listeners = {};
          created.push(this);
        }
        addEventListener(name, fn) {
          this.listeners[name] = fn;
        }
        play() {
          this.paused = false;
          this.listeners.play?.();
          return Promise.resolve();
        }
        pause() {
          this.paused = true;
          this.listeners.pause?.();
        }
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('loads no audio and shows no captions until the visitor taps play', () => {
    render(<NarrationPlayer narration={narration} />);

    expect(created).toHaveLength(0);
    expect(screen.queryByTestId('narration-caption')).toBeNull();
    expect(screen.getByRole('button', { name: /play the one minute walkthrough/i })).toBeInTheDocument();
  });

  it('plays the named clip from this site on tap, then pauses on a second tap', () => {
    render(<NarrationPlayer narration={narration} />);

    fireEvent.click(screen.getByRole('button'));
    expect(created).toHaveLength(1);
    expect(created[0].src).toMatch(/audio\/walkthroughs\/agentops\.mp3$/);
    expect(screen.getByRole('button', { name: /pause the walkthrough/i })).toBeInTheDocument();
    expect(screen.getByTestId('narration-caption')).toHaveTextContent('One short one.');

    fireEvent.click(screen.getByRole('button'));
    expect(created[0].paused).toBe(true);
    expect(screen.getByRole('button', { name: /play the one minute walkthrough/i })).toBeInTheDocument();
  });

  it('moves the highlighted sentence as the clip advances', () => {
    render(<NarrationPlayer narration={narration} />);
    fireEvent.click(screen.getByRole('button'));

    created[0].currentTime = 59;
    act(() => created[0].listeners.timeupdate());

    expect(screen.getByText('Three.')).toHaveClass('st-nar-now');
    expect(screen.getByText('One short one.')).toHaveClass('st-nar-dim');
  });
});

describe('caption timing', () => {
  it('starts the first sentence at zero and keeps starts in order', () => {
    const marks = sentenceMarks(narration.sentences);
    expect(marks[0]).toBe(0);
    expect(marks[1]).toBeGreaterThan(marks[0]);
    expect(marks[2]).toBeGreaterThan(marks[1]);
    expect(marks[2]).toBeLessThan(1);
  });

  it('picks the last sentence whose start has passed', () => {
    const marks = [0, 0.4, 0.8];
    expect(activeIndex(marks, 0)).toBe(0);
    expect(activeIndex(marks, 0.5)).toBe(1);
    expect(activeIndex(marks, 0.99)).toBe(2);
  });
});
