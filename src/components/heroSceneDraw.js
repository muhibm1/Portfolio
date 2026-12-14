// The drawing behind the home hero (src/components/HeroScene.jsx). Signals travel along four
// curved lanes into the centre node, and one line of resolved incidents travels out to the
// right. Every letter is placed along its curve at a constant speed, so the text reads as one
// smooth stream. `startHeroScene` wires it to the page's elements and returns the function that
// stops it.

const SPEED = 52; // pixels a second, on both sides of the node
const CANVAS_PAD = 64; // the canvas reaches this far past the stage, so nothing is clipped
const FONT = '"Hanken Grotesk", sans-serif';
const MESSAGE_GAP = '        ';
const OUTPUT_GAP = '      ';
const CHIP_EVERY_MS = 2600;
const COLOR = { line: 'rgba(237,237,234,.16)', text: '#8f8e88', accent: '#edede9', label: '#77766f' };
const ICONS = {
  alert: { rects: [], paths: ['M6 16v-5a6 6 0 0 1 12 0v5l1.5 2.5h-15z', 'M10 21h4'] },
  log: { rects: [[4, 3, 16, 18, 3]], paths: ['M8 8h8M8 12h8M8 16h5'] },
  metric: { rects: [], paths: ['M4 20h16', 'M6 15l4-5 3 3 5-7'] },
  deploy: { rects: [], paths: ['M12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M4 7.5l8 4.5 8-4.5M12 12v9'] },
};
const CHECK_ICON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';

/**
 * Starts the scene on `elements` ({ stage, canvas, node, chips, sideIn, sideOut }) with the copy
 * in `scene` (home.hero.scene). With `still` true it draws one frame and never moves. Returns a
 * function that stops every timer, observer and frame. Does nothing where a canvas cannot draw.
 */
export function startHeroScene(elements, scene, still) {
  const { stage, canvas, node, chips, sideIn, sideOut } = elements;
  const ctx = canvas.getContext?.('2d');
  if (!ctx || typeof Path2D === 'undefined') return () => {};

  const iconPaths = {};
  for (const name of Object.keys(ICONS)) iconPaths[name] = ICONS[name].paths.map((d) => new Path2D(d));
  const outputText = scene.output.map((line) => line + OUTPUT_GAP).join('');

  let layoutState = null;
  let visible = true;
  let lastFrameAt = 0;
  let frame = 0;
  let chipIndex = 0;
  let stopped = false;
  const timers = [];
  const observers = [];

  // Sizes the canvas to the stage and works out every lane, its letters and the output line.
  function layout() {
    const width = stage.offsetWidth;
    const height = stage.offsetHeight;
    if (!width || !height) return;
    const narrow = width < 760;
    const fontSize = narrow ? 12 : 15;
    const pad = narrow ? 20 : 48;
    const centreX = width / 2;
    const centreY = height - (narrow ? 120 : 150);
    const diameter = narrow ? 60 : 76;
    const radius = diameter / 2;
    const streams = narrow ? scene.streams.slice(0, 3) : scene.streams;
    const laneGap = narrow ? 74 : 92;
    const iconSize = narrow ? 15 : 18;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    canvas.style.width = `${width + CANVAS_PAD * 2}px`;
    canvas.style.height = `${height + CANVAS_PAD * 2}px`;
    canvas.width = Math.round((width + CANVAS_PAD * 2) * dpr);
    canvas.height = Math.round((height + CANVAS_PAD * 2) * dpr);
    const font = `500 ${fontSize}px ${FONT}`;
    ctx.font = font;
    const widthOf = (character) => ctx.measureText(character).width || 4;

    const lanes = streams.map((stream, index) => {
      const startY = centreY - (laneGap * (streams.length - 1)) / 2 + index * laneGap - (narrow ? 30 : 10);
      const startX = narrow ? -10 : pad;
      const endX = centreX - radius;
      const points = [
        [startX, startY],
        [startX + (endX - startX) * 0.55, startY],
        [startX + (endX - startX) * 0.62, centreY],
        [endX, centreY],
      ];
      const glyphs = [];
      for (const message of stream.messages) {
        glyphs.push({ icon: stream.icon, width: iconSize + 10 });
        for (const character of message + MESSAGE_GAP) glyphs.push({ ch: character, width: widthOf(character) });
      }
      const path = arcLengthTable(points);
      const run = repeatToFill(glyphs, path.len);
      return { startY, startX, points, label: stream.label, len: path.len, lut: path.lut, glyphs: run.glyphs, unit: run.unit, offset: index * 137 };
    });

    const outStartX = centreX + radius;
    const span = width + 40 - outStartX;
    const rise = Math.min(52, span * 0.085);
    const outPoints = [
      [outStartX, centreY],
      [outStartX + span * 0.45, centreY],
      [outStartX + span * 0.6, centreY - rise * 0.45],
      [width + 40, centreY - rise],
    ];
    const outPath = arcLengthTable(outPoints);
    const outRun = repeatToFill(
      Array.from(outputText, (character) => ({ ch: character, width: widthOf(character) })),
      outPath.len,
    );

    layoutState = {
      narrow,
      font,
      dpr,
      iconSize,
      lanes,
      outPoints,
      out: { len: outPath.len, lut: outPath.lut, glyphs: outRun.glyphs, unit: outRun.unit, offset: layoutState?.out.offset ?? 0 },
    };

    node.style.left = `${centreX}px`;
    node.style.top = `${centreY}px`;
    node.style.width = `${diameter}px`;
    node.style.height = `${diameter}px`;
    chips.style.left = `${centreX}px`;
    chips.style.top = `${centreY - radius * 1.45 - (narrow ? 34 : 42)}px`;
    const sideTop = `${lanes[0].startY - 60}px`;
    sideIn.style.top = sideTop;
    sideOut.style.top = sideTop;
    sideIn.hidden = narrow;
    sideOut.hidden = narrow;
  }

  // Moves the drawing origin to distance `s` along a curve, turned to the curve's direction.
  function placeAt(lut, s) {
    const state = layoutState;
    const last = lut.length / 3 - 2;
    const index = Math.max(0, Math.min(last, Math.floor(s)));
    const part = Math.max(0, Math.min(1, s - index));
    const k = index * 3;
    const x = lut[k] + (lut[k + 3] - lut[k]) * part;
    const y = lut[k + 1] + (lut[k + 4] - lut[k + 1]) * part;
    const angle = lut[k + 2] + (lut[k + 5] - lut[k + 2]) * part;
    const cos = Math.cos(angle) * state.dpr;
    const sin = Math.sin(angle) * state.dpr;
    ctx.setTransform(cos, sin, -sin, cos, (x + CANVAS_PAD) * state.dpr, (y + CANVAS_PAD) * state.dpr);
  }

  function resetOrigin() {
    const { dpr } = layoutState;
    ctx.setTransform(dpr, 0, 0, dpr, CANVAS_PAD * dpr, CANVAS_PAD * dpr);
  }

  function traceCurve(points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    ctx.bezierCurveTo(points[1][0], points[1][1], points[2][0], points[2][1], points[3][0], points[3][1]);
  }

  function traceRoundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Draws one frame, `seconds` after the last one.
  function draw(seconds) {
    const state = layoutState;
    if (!state) return;
    const speed = SPEED * (state.narrow ? 0.8 : 1);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    resetOrigin();

    // The lanes, their labels and the output line.
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = COLOR.line;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.24;
    for (const lane of state.lanes) {
      traceCurve(lane.points);
      ctx.stroke();
    }
    if (!state.narrow) {
      ctx.font = `500 12px ${FONT}`;
      ctx.textAlign = 'left';
      for (const lane of state.lanes) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = COLOR.label;
        ctx.fillText(lane.label, lane.startX, lane.startY - 16);
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = COLOR.line;
        ctx.beginPath();
        ctx.arc(lane.startX, lane.startY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = COLOR.accent;
    ctx.lineWidth = 2;
    traceCurve(state.outPoints);
    ctx.stroke();

    // The signals, fading out as they reach the node.
    ctx.font = state.font;
    ctx.textAlign = 'center';
    for (const lane of state.lanes) {
      lane.offset = (lane.offset + speed * seconds) % lane.unit;
      let position = lane.len + lane.offset;
      for (let n = lane.glyphs.length - 1; n >= 0; n -= 1) {
        const glyph = lane.glyphs[n];
        position -= glyph.width;
        const middle = position + glyph.width / 2;
        if (middle < 0 || middle > lane.len) continue;
        const fade = state.narrow
          ? clamp01((lane.len - middle - 14) / 50) * Math.min(1, middle / 24)
          : clamp01((lane.len - middle - 60) / 180) * Math.min(1, middle / 60);
        if (fade <= 0) continue;
        ctx.globalAlpha = 0.9 * fade;
        placeAt(lane.lut, middle);
        if (glyph.icon) {
          drawIcon(glyph.icon, state.iconSize);
        } else if (glyph.ch !== ' ') {
          ctx.fillStyle = COLOR.text;
          ctx.fillText(glyph.ch, 0, state.narrow ? 4 : 5);
        }
      }
    }

    // The resolved incidents, running out along the output line.
    const out = state.out;
    out.offset = (out.offset + speed * seconds) % out.unit;
    let position = out.offset - out.unit;
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLOR.text;
    for (const glyph of out.glyphs) {
      const middle = position + glyph.width / 2;
      position += glyph.width;
      if (middle < 0 || middle > out.len || glyph.ch === ' ') continue;
      placeAt(out.lut, middle);
      ctx.fillText(glyph.ch, 0, state.narrow ? -10 : -12);
    }
    resetOrigin();
  }

  // The small boxed icon that leads each signal.
  function drawIcon(name, size) {
    traceRoundRect(-size / 2, -size / 2, size, size, 5);
    ctx.fillStyle = COLOR.accent;
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * 0.12;
    ctx.fill();
    ctx.globalAlpha = alpha * 0.4;
    ctx.strokeStyle = COLOR.accent;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = alpha;
    const scale = (size * 0.66) / 24;
    ctx.transform(scale, 0, 0, scale, -size * 0.33, -size * 0.33);
    ctx.strokeStyle = COLOR.line;
    ctx.lineWidth = 2.2;
    for (const [x, y, w, h, r] of ICONS[name].rects) {
      traceRoundRect(x, y, w, h, r);
      ctx.stroke();
    }
    for (const path of iconPaths[name]) ctx.stroke(path);
  }

  function loop(now) {
    if (stopped) return;
    const seconds = Math.min(0.05, (now - lastFrameAt) / 1000);
    lastFrameAt = now;
    if (visible) draw(seconds);
    frame = requestAnimationFrame(loop);
  }

  // Shows the next step above the node; the one before it lifts away.
  function showChip(animated) {
    const chip = document.createElement('div');
    chip.className = 'st-chip';
    if (animated) chip.dataset.mode = 'in';
    chip.innerHTML = CHECK_ICON;
    chip.appendChild(document.createTextNode(scene.chips[chipIndex % scene.chips.length]));
    const previous = chips.lastElementChild;
    chips.appendChild(chip);
    if (previous) {
      previous.dataset.mode = 'out';
      timers.push(setTimeout(() => previous.remove(), 300));
    }
  }

  function start() {
    if (stopped) return;
    layout();
    draw(0);
    showChip(false);
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(() => {
        layout();
        draw(0);
      });
      resizeObserver.observe(stage);
      observers.push(resizeObserver);
    }
    stage.dataset.on = 'true';
    if (still) return;

    node.dataset.live = 'true';
    timers.push(
      setInterval(() => {
        if (!visible || document.hidden) return;
        chipIndex += 1;
        showChip(true);
      }, CHIP_EVERY_MS),
    );
    if (typeof IntersectionObserver !== 'undefined') {
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        lastFrameAt = performance.now();
      });
      visibilityObserver.observe(stage);
      observers.push(visibilityObserver);
    }
    lastFrameAt = performance.now();
    frame = requestAnimationFrame(loop);
  }

  // Letter widths depend on the typeface, so the first layout waits for it to load.
  if (document.fonts?.ready) document.fonts.ready.then(start, start);
  else start();

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    for (const timer of timers) clearTimeout(timer);
    for (const observer of observers) observer.disconnect();
    chips.replaceChildren();
  };
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

/**
 * Walks a cubic curve (four [x, y] points) and returns `{ len, lut }`: its length in pixels and a
 * table of x, y and direction for every pixel of that length, so a letter can be placed at any
 * distance along the curve without solving the curve again.
 */
export function arcLengthTable(points) {
  const STEPS = 240;
  const xs = [];
  const ys = [];
  const lengths = [0];
  let previousX = points[0][0];
  let previousY = points[0][1];
  for (let i = 0; i <= STEPS; i += 1) {
    const u = i / STEPS;
    const a = 1 - u;
    const b0 = a * a * a;
    const b1 = 3 * a * a * u;
    const b2 = 3 * a * u * u;
    const b3 = u * u * u;
    const x = b0 * points[0][0] + b1 * points[1][0] + b2 * points[2][0] + b3 * points[3][0];
    const y = b0 * points[0][1] + b1 * points[1][1] + b2 * points[2][1] + b3 * points[3][1];
    xs.push(x);
    ys.push(y);
    if (i) lengths.push(lengths[i - 1] + Math.hypot(x - previousX, y - previousY));
    previousX = x;
    previousY = y;
  }

  const len = lengths[STEPS];
  const count = Math.ceil(len) + 2;
  const lut = new Float32Array(count * 3);
  let j = 0;
  for (let s = 0; s < count; s += 1) {
    const distance = Math.min(s, len);
    while (j < STEPS - 1 && lengths[j + 1] < distance) j += 1;
    const part = (distance - lengths[j]) / (lengths[j + 1] - lengths[j] || 1);
    lut[s * 3] = xs[j] + (xs[j + 1] - xs[j]) * part;
    lut[s * 3 + 1] = ys[j] + (ys[j + 1] - ys[j]) * part;
    lut[s * 3 + 2] = Math.atan2(ys[j + 1] - ys[j], xs[j + 1] - xs[j]);
  }
  return { len, lut };
}

/**
 * Repeats `glyphs` until the run is longer than `len` plus one full repeat, so the stream can
 * loop without a gap. Returns `{ glyphs, unit }`, where `unit` is the width of one repeat.
 */
export function repeatToFill(glyphs, len) {
  const unit = glyphs.reduce((total, glyph) => total + glyph.width, 0) || 1;
  let filled = [];
  let covered = 0;
  while (covered < len + unit) {
    filled = filled.concat(glyphs);
    covered += unit;
  }
  return { glyphs: filled, unit };
}
