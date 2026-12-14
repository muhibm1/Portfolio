// Draws the call orb onto a 2D canvas, one frame at a time. The orb shows what the agent is
// doing: it drifts slowly when idle, breathes with the caller's voice while listening, swirls
// with orbiting points while thinking (the model or the shop's code is working), and swells with
// the agent's voice while speaking. Colours are the site's royal blues.

export const ORB_STATES = ['idle', 'connecting', 'listening', 'thinking', 'speaking'];

// How fast the inner light moves in each state, in turns a second.
const DRIFT = { idle: 0.05, connecting: 0.18, listening: 0.08, thinking: 0.35, speaking: 0.12 };

/**
 * Paints one frame. `t` is seconds since the orb started, `level` the live voice level from 0 to
 * 1 (the caller's while listening, the agent's while speaking). `still` draws a calm frame with
 * no motion, for visitors who ask their device for less movement.
 */
export function drawOrb(ctx, { size, t, state, level = 0, still = false }) {
  const cx = size / 2;
  const cy = size / 2;
  const base = size * 0.3;
  const voice = Math.min(1, Math.max(0, level));
  const breathe = still ? 0 : Math.sin(t * 1.4) * 0.015;
  const swell = state === 'speaking' || state === 'listening' ? voice * 0.12 : 0;
  const r = base * (1 + breathe + swell);

  ctx.clearRect(0, 0, size, size);

  // The halo: wider and brighter while the agent speaks.
  const haloReach = r * (1.45 + (state === 'speaking' ? voice * 0.5 : 0));
  const halo = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, haloReach);
  halo.addColorStop(0, 'rgba(237,237,234,0.18)');
  halo.addColorStop(1, 'rgba(237,237,234,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloReach, 0, Math.PI * 2);
  ctx.fill();

  // The sphere itself.
  const body = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
  body.addColorStop(0, '#f4f4f1');
  body.addColorStop(0.45, '#8f8e88');
  body.addColorStop(1, '#2a2a2d');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Light moving inside the sphere, clipped to it.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const turn = still ? 0 : t * DRIFT[state] * Math.PI * 2;
  const blobs = [
    { phase: 0, reach: 0.45, size: 0.75, colour: '237,237,234' },
    { phase: 2.1, reach: 0.5, size: 0.6, colour: '255,255,255' },
    { phase: 4.2, reach: 0.4, size: 0.7, colour: '63,174,106' },
  ];
  for (const blob of blobs) {
    const angle = turn + blob.phase;
    const wobble = still ? 0 : Math.sin(t * 0.9 + blob.phase) * 0.08;
    const bx = cx + Math.cos(angle) * r * (blob.reach + wobble);
    const by = cy + Math.sin(angle * 1.3) * r * (blob.reach - wobble);
    const br = r * blob.size * (1 + voice * 0.25);
    const glow = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    glow.addColorStop(0, `rgba(${blob.colour},0.55)`);
    glow.addColorStop(1, `rgba(${blob.colour},0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // A soft rim so the sphere reads as glass.
  ctx.strokeStyle = 'rgba(237,237,234,0.3)';
  ctx.lineWidth = Math.max(1, size * 0.006);
  ctx.beginPath();
  ctx.arc(cx, cy, r - ctx.lineWidth, 0, Math.PI * 2);
  ctx.stroke();

  // Listening: a ring that follows the caller's voice.
  if (state === 'listening') {
    ctx.strokeStyle = `rgba(237,237,234,${0.18 + voice * 0.5})`;
    ctx.lineWidth = Math.max(1.5, size * 0.01);
    ctx.beginPath();
    ctx.arc(cx, cy, r * (1.18 + voice * 0.25), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Thinking and connecting: points orbiting the sphere.
  if (state === 'thinking' || state === 'connecting') {
    const count = state === 'thinking' ? 3 : 1;
    const orbit = r * 1.28;
    for (let i = 0; i < count; i += 1) {
      const a = (still ? 0 : t * (state === 'thinking' ? 2.4 : 1.6)) + (i * Math.PI * 2) / count;
      ctx.fillStyle = state === 'thinking' ? '#8f8e88' : '#ededea';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * orbit, cy + Math.sin(a) * orbit, size * 0.018, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
