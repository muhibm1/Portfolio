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
