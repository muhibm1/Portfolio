import { useEffect, useRef, useState } from 'react';
import { activeIndex, sentenceMarks } from './narrationTiming';

// A short spoken tour of one project: a play button, a progress bar and captions that follow the
// voice. The audio is a recorded file served from this site; nothing is fetched until the visitor
// taps play, and nothing starts by itself.
//
// `narration` is { clip, sentences }. `variant` is "band" on the blue header and "page" in the body.
// The clip that is playing now, so starting one pauses any other on the page.
let playingNow = null;

export default function NarrationPlayer({ narration, variant = 'page' }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [fraction, setFraction] = useState(0);
  const [started, setStarted] = useState(false);

  const { clip, sentences } = narration;
  const marks = sentenceMarks(sentences);
  const active = activeIndex(marks, fraction);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  // Builds the audio element on the first tap, so a page that is never played loads no audio.
  function ensureAudio() {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/walkthroughs/${clip}.mp3`);
    audio.preload = 'auto';
    audio.addEventListener('timeupdate', () => {
      if (audio.duration) setFraction(audio.currentTime / audio.duration);
    });
    audio.addEventListener('ended', () => {
      setPlaying(false);
      setFraction(0);
    });
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('play', () => setPlaying(true));
    audioRef.current = audio;
    return audio;
  }

  function toggle() {
    const audio = ensureAudio();
    setStarted(true);
    if (audio.paused) {
      if (playingNow && playingNow !== audio) playingNow.pause();
      playingNow = audio;
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }

  // Jumps to the point on the bar that was tapped.
  function seek(event) {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const box = event.currentTarget.getBoundingClientRect();
    const next = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    audio.currentTime = next * audio.duration;
    setFraction(next);
  }

  return (
    <div className={`st-nar st-nar-${variant}`}>
      <button
        type="button"
        className="st-nar-btn"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? 'Pause the walkthrough' : 'Play the one minute walkthrough'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
        <span>{playing ? 'Pause' : started ? 'Continue' : 'Listen, 1 minute'}</span>
      </button>
      {started && (
        <div className="st-nar-panel">
          <div className="st-nar-bar" onClick={seek} data-testid="narration-bar">
            <i style={{ width: `${fraction * 100}%` }} />
          </div>
          <p className="st-nar-cap" data-testid="narration-caption">
            {sentences.map((sentence, index) => (
              <span key={index} className={index === active ? 'st-nar-now' : 'st-nar-dim'}>
                {sentence}{' '}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}
