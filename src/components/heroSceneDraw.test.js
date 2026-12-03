import { afterEach, describe, expect, it, vi } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import { arcLengthTable, repeatToFill, startHeroScene } from './heroSceneDraw';

const { scene } = portfolioData.home.hero;

describe('arcLengthTable', () => {
  it('measures a straight line exactly and tables one entry for each pixel of it', () => {
    const { len, lut } = arcLengthTable([[0, 0], [100, 0], [200, 0], [300, 0]]);

    expect(len).toBeCloseTo(300, 3);
    expect(lut.length / 3).toBe(302);
    expect(lut[0]).toBeCloseTo(0, 3);
    expect(lut[150 * 3]).toBeCloseTo(150, 1);
    expect(lut[150 * 3 + 1]).toBeCloseTo(0, 3);
    expect(lut[150 * 3 + 2]).toBeCloseTo(0, 3);
  });

  it('steps one pixel at a time along a curve, so text moves at a constant speed', () => {
    const { len, lut } = arcLengthTable([[0, 0], [300, 0], [340, 200], [560, 200]]);

    expect(len).toBeGreaterThan(Math.hypot(560, 200));
    for (let s = 1; s < Math.floor(len); s += 1) {
      const step = Math.hypot(lut[s * 3] - lut[(s - 1) * 3], lut[s * 3 + 1] - lut[(s - 1) * 3 + 1]);
      expect(step).toBeGreaterThan(0.9);
      expect(step).toBeLessThan(1.1);
    }
  });

  it('ends on the curve\'s last point', () => {
    const { len, lut } = arcLengthTable([[0, 0], [300, 0], [340, 200], [560, 200]]);
    const last = Math.ceil(len) * 3;

    expect(lut[last]).toBeCloseTo(560, 0);
    expect(lut[last + 1]).toBeCloseTo(200, 0);
  });
});

describe('repeatToFill', () => {
  it('repeats the glyphs until the run covers the curve plus one full repeat, so the loop has no gap', () => {
    const glyphs = [{ ch: 'a', width: 10 }, { ch: 'b', width: 15 }];
    const { glyphs: filled, unit } = repeatToFill(glyphs, 100);

    expect(unit).toBe(25);
    expect(filled.length % glyphs.length).toBe(0);
    const total = filled.reduce((sum, glyph) => sum + glyph.width, 0);
    expect(total).toBeGreaterThanOrEqual(125);
    expect(total).toBeLessThan(125 + unit);
  });

  it('never loops forever on glyphs with no width', () => {
    expect(repeatToFill([{ ch: ' ', width: 0 }], 5).unit).toBe(1);
  });
});

describe('startHeroScene', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does nothing, and returns a stop function, where a canvas cannot draw', () => {
    const elements = sceneElements();
    const stop = startHeroScene(elements, scene, false);

    expect(typeof stop).toBe('function');
    expect(elements.chips.children).toHaveLength(0);
    expect(() => stop()).not.toThrow();
  });

  it('draws one frame, shows the first step and starts no loop when the visitor asks for reduced motion', () => {
    vi.stubGlobal('Path2D', class {});
    const requestFrame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', requestFrame);
    const elements = sceneElements(fakeContext());

    const stop = startHeroScene(elements, scene, true);

    expect(elements.stage.dataset.on).toBe('true');
    expect(elements.chips.children).toHaveLength(1);
    expect(elements.chips.textContent).toBe(scene.chips[0]);
    expect(elements.node.dataset.live).toBeUndefined();
    expect(requestFrame).not.toHaveBeenCalled();
    stop();
    expect(elements.chips.children).toHaveLength(0);
  });

  it('starts the loop and centres the node on the stage when motion is allowed, and stops cleanly', () => {
    vi.stubGlobal('Path2D', class {});
    const requestFrame = vi.fn(() => 7);
    const cancelFrame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', requestFrame);
    vi.stubGlobal('cancelAnimationFrame', cancelFrame);
    const elements = sceneElements(fakeContext());

    const stop = startHeroScene(elements, scene, false);

    expect(requestFrame).toHaveBeenCalledTimes(1);
    expect(elements.node.dataset.live).toBe('true');
    expect(elements.node.style.left).toBe('600px');
    expect(elements.node.style.top).toBe('270px');
    expect(elements.sideIn.hidden).toBe(false);
    stop();
    expect(cancelFrame).toHaveBeenCalledWith(7);
  });

  it('drops to three lanes and hides the side labels on a narrow screen', () => {
    vi.stubGlobal('Path2D', class {});
    vi.stubGlobal('requestAnimationFrame', vi.fn());
    const context = fakeContext();
    const elements = sceneElements(context, 390, 300);

    startHeroScene(elements, scene, true)();

    expect(elements.sideIn.hidden).toBe(true);
    expect(elements.sideOut.hidden).toBe(true);
    // One curve per lane plus the output line.
    expect(context.bezierCurveTo).toHaveBeenCalledTimes(4);
  });
});

describe('the scene copy', () => {
  it('names only actions the AgentOps runbook allows, each one approved by a person', () => {
    expect(scene.output).toHaveLength(4);
    expect(scene.output.join(' ')).toMatch(/rolled back/);
    expect(scene.output.join(' ')).toMatch(/circuit breaker/);
    expect(scene.output.join(' ')).toMatch(/rerun/);
    expect(scene.output.join(' ')).toMatch(/scaled up/);
    expect(scene.chips).toContain('Approved by on-call');
  });

  it('writes no dash in any moving line', () => {
    const lines = [...scene.streams.flatMap((stream) => stream.messages), ...scene.output, ...scene.chips];
    for (const line of lines) expect(line).not.toMatch(/[–—]/);
  });
});

// The six elements the scene needs, on a stage of the given size. Without `context` the canvas
// cannot draw, which is the test setup's default.
function sceneElements(context = null, width = 1200, height = 420) {
  const stage = document.createElement('div');
  Object.defineProperty(stage, 'offsetWidth', { value: width });
  Object.defineProperty(stage, 'offsetHeight', { value: height });
  const canvas = document.createElement('canvas');
  canvas.getContext = () => context;
  return {
    stage,
    canvas,
    node: document.createElement('div'),
    chips: document.createElement('div'),
    sideIn: document.createElement('span'),
    sideOut: document.createElement('span'),
  };
}

// A 2D context that records calls and measures every character as 8px wide.
function fakeContext() {
  const context = { measureText: () => ({ width: 8 }) };
  for (const name of ['setTransform', 'clearRect', 'beginPath', 'moveTo', 'bezierCurveTo', 'stroke', 'fill', 'fillText', 'arc', 'arcTo', 'closePath', 'transform']) {
    context[name] = vi.fn();
  }
  return context;
}
