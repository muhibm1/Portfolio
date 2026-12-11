import { useEffect, useRef, useState } from 'react';
import AgentOpsScreen from './films/AgentOpsScreen';
import CasePilotScreen from './films/CasePilotScreen';
import { AGENTOPS_SHOTS, CASEPILOT_SHOTS } from './films/filmShots';

const FILMS = {
  agentops: { Screen: AgentOpsScreen, shots: AGENTOPS_SHOTS },
  casepilot: { Screen: CasePilotScreen, shots: CASEPILOT_SHOTS },
};

/**
 * A short film of one project at work, played on a drawing of the platform it runs in: the shop's
 * operations dashboard for AgentOps, the Salesforce case console for CasePilot. The screen is a
 * fixed 1280 by 720 drawing; a camera moves over it scene by scene, and the data on it changes as
 * the story goes. The visitor presses Play and watches, or jumps between scenes on the bar below.
 *
 * `film` is the `film` block from portfolioData ({ film, label, poster, note, controls, scenes,
 * screen }); `replay` is portfolioData.homeReplay, the recorded run the AgentOps film draws from.
 * Server rendering and the first client render both show the poster, so hydration matches.
 */
export default function ProductFilm({ film, replay }) {
  const { Screen, shots } = FILMS[film.film];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [size, setSize] = useState(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const scenes = film.scenes;
  const scene = scenes[index];
  const last = index === scenes.length - 1;

  // Measures the stage, so the camera can fit each shot to it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      if (stage.clientWidth) setSize({ w: stage.clientWidth, h: stage.clientHeight });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Moves to the next scene after this one's time, and stops after the last.
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => {
      if (last) setPlaying(false);
      else setIndex((i) => i + 1);
    }, scene.seconds * 1000);
    return () => clearTimeout(timer);
  }, [playing, index, last, scene.seconds]);

  function play() {
    if (last && started) setIndex(0);
    setStarted(true);
    setPlaying(true);
  }

  function goTo(next) {
    setStarted(true);
    setIndex(next);
  }

  function fullScreen() {
    const frame = frameRef.current;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else frame?.requestFullscreen?.();
  }

  const camera = size ? cameraFor(shots[index], size) : null;
  const finished = started && last && !playing;

  return (
    <figure className="fm" aria-label={film.label}>
      <div className={`fm-frame${playing ? ' fm-playing' : ''}`} ref={frameRef}>
        <div className="fm-stage" ref={stageRef}>
          <div
            className={`fm-camera${started ? '' : ' fm-camera-rest'}`}
            style={camera ? { transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`, opacity: 1 } : undefined}
            aria-hidden="true"
          >
            <div
              className={`fm-drift fm-drift-${index % 2 ? 'b' : 'a'}`}
              style={camera ? { transformOrigin: `${camera.cx}px ${camera.cy}px`, animationDuration: `${scene.seconds + 1}s` } : undefined}
            >
              <Screen scene={started ? index : -1} screen={film.screen} replay={replay} />
            </div>
          </div>
          <div className="fm-vignette" aria-hidden="true" />
          {!started && (
            <div className="fm-poster">
              <button type="button" className="fm-poster-play" onClick={play} aria-label={film.controls.play}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              </button>
              <p className="fm-poster-title">{film.poster.title}</p>
              <p className="fm-poster-sub">{film.poster.sub}</p>
            </div>
          )}
        </div>

        <div className="fm-caption" aria-live="polite" key={started ? index : 'poster'}>
          {started && (
            <>
              <p className="fm-kicker">{scene.kicker}</p>
              <h3 className="fm-title">{scene.title}</h3>
              <p className="fm-line">{scene.line}</p>
            </>
          )}
        </div>

        <div className="fm-bar">
          <button
            type="button"
            className="fm-btn"
            onClick={() => (playing ? setPlaying(false) : play())}
            aria-label={playing ? film.controls.pause : finished ? film.controls.again : film.controls.play}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : finished ? <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" /> : <path d="M8 5v14l11-7z" />}
            </svg>
          </button>
          <ol className="fm-segs" aria-label={film.controls.scenes}>
            {scenes.map((item, i) => (
              <li key={item.title}>
                <button
                  type="button"
                  className={`fm-seg${started && i < index ? ' fm-seg-done' : ''}${started && i === index ? ' fm-seg-on' : ''}`}
                  style={{ '--fm-seconds': `${item.seconds}s` }}
                  onClick={() => goTo(i)}
                  aria-label={`${i + 1}. ${item.title}`}
                  aria-current={started && i === index ? 'step' : undefined}
                >
                  <i key={`${index}-${playing}`} />
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="fm-btn fm-btn-quiet" onClick={fullScreen} aria-label={film.controls.fullScreen}>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="fm-stroke"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          </button>
        </div>
      </div>
      {film.note && <figcaption className="fm-note">{film.note}</figcaption>}
    </figure>
  );
}

// Where the screen sits and how large, so the shot's rectangle fills the stage. On a wide stage
// the bottom of the stage is left for the caption that lies over the picture.
function cameraFor(shot, size) {
  const tall = size.w < 560;
  const [x, y, w, h] = tall && shot.tall ? shot.tall : shot.wide;
  const usable = tall ? size.h : size.h * 0.7;
  const scale = Math.min(size.w / w, usable / h);
  const cx = x + w / 2;
  const cy = y + h / 2;
  return { scale, x: size.w / 2 - cx * scale, y: usable / 2 - cy * scale, cx, cy };
}
