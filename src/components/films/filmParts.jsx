// Small moving pieces the film screens share (src/components/films/).

// A value that changes from one reading to the next part way through a scene. With `run` it
// plays the change; with `done` it rests on the new value; otherwise it rests on the old one.
export function Flip({ from, to, run, done, tone }) {
  if (from === to) return <strong>{from}</strong>;
  const state = run ? ' fm-flip-run' : done ? ' fm-flip-done' : '';
  return (
    <strong className={`fm-flip${state}${tone ? ` fm-flip-${tone}` : ''}`}>
      <span>{from}</span>
      <span>{to}</span>
    </strong>
  );
}

// A ring that spins while something is being checked, then becomes a tick `at` seconds in.
export function Tick({ at, refused }) {
  return (
    <span className={`fm-tick${refused ? ' fm-tick-no' : ''}`} style={{ '--fm-at': `${at}s` }}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {refused ? <path d="M7 7l10 10M17 7L7 17" /> : <path d="M5 12.5l4.5 4.5L19 7.5" />}
      </svg>
    </span>
  );
}

// Text that writes itself in, one sentence after another, starting `start` seconds in.
export function Wipe({ text, start, className }) {
  const sentences = text.split(/(?<=[.!?])\s+/).map((sentence) => `${sentence} `);
  const pace = (sentence) => Math.min(1.6, 0.5 + sentence.length / 90);
  const delays = sentences.map((_, i) => start + sentences.slice(0, i).reduce((sum, sentence) => sum + pace(sentence), 0));
  return (
    <p className={`fm-wipe${className ? ` ${className}` : ''}`}>
      {sentences.map((sentence, i) => (
        <span key={i} style={{ animationDelay: `${delays[i].toFixed(2)}s` }}>{sentence}</span>
      ))}
    </p>
  );
}

// A stream of text travelling along a curved lane at a constant speed, like the lanes in the home
// hero. `d` is the lane, drawn left to right; `fade` is [x1, x2], the span over which the text
// fades in and out at the lane's ends; `back` sends the text right to left; `still` holds it.
export function Stream({ id, d, text, tone, label, labelAt, fade, back, still, size = 17, speed = 70 }) {
  const gap = '      ';
  const unit = (text.length + gap.length) * size * 0.5;
  const repeats = Math.ceil(2200 / unit) + 1;
  return (
    <g className={`fm-stream${tone ? ` fm-stream-${tone}` : ''}`}>
      <defs>
        <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1={fade[0]} x2={fade[1]} y1="0" y2="0">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.12" stopColor="#fff" />
          <stop offset="0.7" stopColor="#fff" />
          <stop offset="0.94" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720">
          <rect width="1280" height="720" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <path id={id} d={d} className="fm-stream-lane" />
      <text fontSize={size} mask={`url(#${id}-mask)`} dy="-7">
        <textPath href={`#${id}`} startOffset={-unit} textLength={unit * repeats} lengthAdjust="spacing">
          {!still && <animate attributeName="startOffset" from={back ? 0 : -unit} to={back ? -unit : 0} dur={`${(unit / speed).toFixed(2)}s`} repeatCount="indefinite" />}
          {(text + gap).repeat(repeats)}
        </textPath>
      </text>
      {label && <text x={labelAt[0]} y={labelAt[1]} className="fm-stream-label">{label}</text>}
    </g>
  );
}

// The agent as a glowing disc where the lanes meet, as in the home hero.
export function StreamNode({ x, y }) {
  return (
    <g className="fm-node" transform={`translate(${x} ${y})`}>
      <circle r="40" className="fm-node-halo" />
      <circle r="26" className="fm-node-disc" />
      <g transform="translate(-12 -12)" className="fm-node-icon">
        <circle cx="5" cy="12" r="2.5" />
        <circle cx="19" cy="5.5" r="2.5" />
        <circle cx="19" cy="18.5" r="2.5" />
        <path d="M7.3 11l9.4-4.4M7.3 13l9.4 4.4" />
      </g>
      <path d="M26 0H44" className="fm-node-out" />
    </g>
  );
}
