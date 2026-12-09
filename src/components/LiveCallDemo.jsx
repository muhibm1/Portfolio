import { useEffect, useRef, useState } from 'react';
import { drawOrb } from './liveCallOrb';
import { prefersReducedMotion } from '../prefersReducedMotion';

// The recogniser reports background noise as "...": a line counts only if it holds a word.
const SPOKEN = /[a-z0-9]/i;

const ORB_SIZE = 220;
const LOG_LIMIT = 8;

/**
 * The live call on the phone support agent's case study: a Call button that connects the
 * visitor's microphone and speaker to the agent, an orb that shows whether it is listening,
 * thinking or speaking, a running log of what was said and what the shop's code checked, and a
 * list of things to ask with the answer to expect. Nothing loads from the voice service until the
 * visitor presses Call.
 */
export default function LiveCallDemo({ block, startCall }) {
  const [phase, setPhase] = useState('idle'); // idle | connecting | live | ended
  const [orbState, setOrbState] = useState('idle');
  const [log, setLog] = useState([]);
  const [notice, setNotice] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(block.maxSeconds);
  const callRef = useRef(null);
  const thinkingRef = useRef(false);
  const logRef = useRef(null);

  // Keep the newest line in view as the log grows.
  useEffect(() => {
    const list = logRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [log]);

  function addLine(who, text) {
    if (!text) return;
    setLog((lines) => [...lines, { who, text }].slice(-LOG_LIMIT));
  }

  async function begin() {
    setNotice('');
    setLog([]);
    setSecondsLeft(block.maxSeconds);
    setPhase('connecting');
    setOrbState('connecting');
    try {
      const open = startCall ?? (await import('./liveCallSession')).startLiveCall;
      callRef.current = await open(block.agentId, {
        onConnect: () => {
          setPhase('live');
          setOrbState('listening');
        },
        onDisconnect: (details) => {
          callRef.current = null;
          setPhase('ended');
          setOrbState('idle');
          if (details?.reason === 'error') setNotice(block.messages.busy);
          else if (details?.reason === 'agent') setNotice(block.messages.agentEnded);
        },
        onError: () => setNotice(block.messages.busy),
        onModeChange: (mode) => {
          if (mode === 'speaking') {
            thinkingRef.current = false;
            setOrbState('speaking');
          } else {
            setOrbState(thinkingRef.current ? 'thinking' : 'listening');
          }
        },
        onMessage: (role, text) => {
          if (role === 'user' && SPOKEN.test(text ?? '')) {
            thinkingRef.current = true;
            setOrbState('thinking');
            addLine('You', text);
          } else if (role !== 'user') {
            addLine('Agent', text);
          }
        },
        onToolRequest: (tool) => {
          thinkingRef.current = true;
          setOrbState('thinking');
          addLine('Code', block.toolLines[tool] ?? block.toolLines.other);
        },
        onToolResponse: () => {},
      });
    } catch (error) {
      callRef.current = null;
      setPhase('ended');
      setOrbState('idle');
      setNotice(error?.name === 'NotAllowedError' ? block.messages.microphone : block.messages.busy);
    }
  }

  async function finish() {
    const call = callRef.current;
    callRef.current = null;
    setPhase('ended');
    setOrbState('idle');
    if (call) await call.end();
  }

  // The countdown while a call is live, ending the call from this side as a backstop to the
  // voice service's own two minute limit.
  useEffect(() => {
    if (phase !== 'live') return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((left) => {
        if (left <= 1) {
          clearInterval(timer);
          finish();
          return 0;
        }
        return left - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // finish only reads a ref, so the effect follows the phase alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Hang up if the visitor leaves the page mid call.
  useEffect(() => () => {
    callRef.current?.end();
  }, []);

  const live = phase === 'live';
  const busy = phase === 'connecting';
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="lc">
      <div className="lc-call">
        <Orb state={orbState} label={block.stateLabels[orbState]} levelSource={callRef} />
        <p className="lc-state" aria-live="polite">
          {block.stateLabels[orbState]}
          {live && <span className="lc-timer"> · {minutes}:{seconds} left</span>}
        </p>
        <button
          type="button"
          className={live || busy ? 'st-btn st-btn-line lc-button' : 'st-btn st-btn-royal lc-button'}
          onClick={live ? finish : begin}
          disabled={busy}
        >
          {live ? 'End call' : busy ? 'Connecting' : phase === 'ended' ? 'Call again' : 'Call the agent'}
        </button>
        {notice && <p className="lc-notice" role="status">{notice}</p>}
        <p className="lc-fine">{block.fineprint}</p>
        <ol ref={logRef} className="lc-log" aria-label="Call log" aria-live="polite">
          {log.length === 0 && <li className="lc-log-empty">{block.logEmpty}</li>}
          {log.map((line, index) => (
            <li key={index} className={`lc-line lc-line-${line.who.toLowerCase()}`}>
              <span className="lc-who">{line.who}</span>
              <span>{line.text}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="lc-account">
        <h3 className="lc-h3">{block.account.heading}</h3>
        <p className="lc-p">{block.account.text}</p>
        <table className="lc-table">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">What is in it</th>
              <th scope="col">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {block.account.orders.map((order) => (
              <tr key={order.number}>
                <td>{order.number}</td>
                <td>{order.items}</td>
                <td>{order.total}</td>
                <td>{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lc-questions-block">
        <h3 className="lc-h3">{block.questionsHeading}</h3>
        <ol className="lc-questions">
          {block.questions.map((item) => (
            <li key={item.ask}>
              <p className="lc-ask">{item.ask}</p>
              <p className="lc-expect">
                <span className="lc-expect-label">Expect: </span>
                {item.expect}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// The canvas orb, redrawn every frame while on screen. The level comes from the live call: the
// agent's voice while it speaks, the caller's while it listens.
function Orb({ state, label, levelSource }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = ORB_SIZE * ratio;
    canvas.height = ORB_SIZE * ratio;
    ctx.scale(ratio, ratio);
    const still = prefersReducedMotion();
    const started = performance.now();
    let smoothed = 0;
    let frame = 0;

    const paint = () => {
      const current = stateRef.current;
      const call = levelSource.current;
      let level = 0;
      if (call && current === 'speaking') level = call.outputLevel();
      else if (call && current === 'listening') level = call.inputLevel();
      smoothed += (level - smoothed) * 0.25;
      drawOrb(ctx, { size: ORB_SIZE, t: (performance.now() - started) / 1000, state: current, level: smoothed, still });
      if (!still) frame = requestAnimationFrame(paint);
    };
    paint();
    // A still orb still has to show a change of state.
    const stillTimer = still ? setInterval(paint, 500) : null;
    return () => {
      cancelAnimationFrame(frame);
      if (stillTimer) clearInterval(stillTimer);
    };
  }, [levelSource]);

  return (
    <canvas
      ref={canvasRef}
      className="lc-orb"
      style={{ width: ORB_SIZE, height: ORB_SIZE }}
      role="img"
      aria-label={`Call orb: ${label.toLowerCase()}`}
    />
  );
}
