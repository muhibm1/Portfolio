import { useEffect, useRef, useState } from 'react';
import { BOX_HEIGHT, routeEdge } from './systemDiagramRoute';

// A watchable, step by step walkthrough of one project, drawn on the project's own system design
// map. Each step lights up the boxes doing the work, sends a dot along the arrow it travels, and
// shows what happened at that point: log lines, checks, a message or a few facts. The visitor
// presses Play and watches, or steps through by hand. Server rendering and the first client render
// both show step one at rest, so hydration matches; timers start only after the visitor presses
// Play.
//
// `tour` is { label, note, steps }, each step { title, caption, nodes, edges?, detail?, seconds? }.
// `system` is the project's `system` block (size, zones, nodes, edges) from portfolioData.
export default function SystemTour({ tour, system }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const scrollRef = useRef(null);
  const steps = tour.steps;
  const step = steps[index];
  const last = index === steps.length - 1;

  // Moves on after the step's own time while playing, and stops at the end.
  useEffect(() => {
    if (!playing || last) return undefined;
    const timer = setTimeout(() => {
      setIndex((i) => i + 1);
      if (index + 1 === steps.length - 1) setPlaying(false);
    }, (step.seconds ?? 6.5) * 1000);
    return () => clearTimeout(timer);
  }, [playing, index, last, step.seconds, steps.length]);

  // On a narrow screen the map scrolls sideways; keep the active boxes in view.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || box.scrollWidth <= box.clientWidth + 2) return;
    const nodes = system.nodes.filter((node) => step.nodes.includes(node.id));
    if (nodes.length === 0) return;
    const centre = nodes.reduce((sum, node) => sum + node.x + node.w / 2, 0) / nodes.length;
    const scale = box.scrollWidth / system.size[0];
    box.scrollTo({ left: Math.max(0, centre * scale - box.clientWidth / 2), behavior: 'smooth' });
  }, [index, step, system]);

  function play() {
    if (last) setIndex(0);
    setPlaying(true);
  }

  function goTo(next) {
    setPlaying(false);
    setIndex(Math.min(steps.length - 1, Math.max(0, next)));
  }

  const [width, height] = system.size;
  const byId = Object.fromEntries(system.nodes.map((node) => [node.id, node]));
  const activeEdges = (step.edges ?? []).map(([from, to]) => `${from}>${to}`);
  const markerId = `tour-head-${system.id}`;

  return (
    <figure className="st-tour" aria-label={tour.label}>
      <div className="st-tour-top">
        <p className="st-tour-count">
          Step {index + 1} of {steps.length}
        </p>
        <div className="st-tour-controls">
          <button type="button" className="st-tour-btn" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous step">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button
            type="button"
            className="st-tour-btn st-tour-play"
            onClick={() => (playing ? setPlaying(false) : play())}
            aria-label={playing ? 'Pause the walkthrough' : last ? 'Watch again from the start' : 'Play the walkthrough'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="st-tour-fill">
              {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
            </svg>
            <span>{playing ? 'Pause' : last ? 'Watch again' : index === 0 ? 'Play' : 'Continue'}</span>
          </button>
          <button type="button" className="st-tour-btn" onClick={() => goTo(index + 1)} disabled={last} aria-label="Next step">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <div className="sd-scroll st-tour-map" ref={scrollRef}>
        <svg viewBox={`0 0 ${width} ${height}`} className="sd-svg" role="img" aria-label={`${tour.label}. Step ${index + 1}: ${step.title}.`}>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="sd-head" />
            </marker>
          </defs>
          {(system.zones ?? []).map((zone) => (
            <g key={zone.label}>
              <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="14" className="sd-zone" />
              <text x={zone.x + 14} y={zone.y + zone.h - 10} className="sd-zone-label">
                {zone.label}
              </text>
            </g>
          ))}
          {system.edges.map((edge, i) => {
            const on = edge.from && activeEdges.includes(`${edge.from}>${edge.to}`);
            const points = routeEdge(edge, byId);
            return (
              <polyline
                key={i}
                points={points.map((point) => point.join(',')).join(' ')}
                className={`sd-edge${edge.dashed ? ' sd-dashed' : ''}${on ? ' st-tour-edge-on' : ' st-tour-dim'}`}
                markerEnd={`url(#${markerId})`}
              />
            );
          })}
          {system.nodes.map((node) => (
            <TourNode key={node.id} node={node} on={step.nodes.includes(node.id)} />
          ))}
          {system.edges
            .filter((edge) => edge.from && activeEdges.includes(`${edge.from}>${edge.to}`))
            .map((edge) => {
              const points = routeEdge(edge, byId);
              const path = `M${points.map((point) => point.join(' ')).join(' L')}`;
              return (
                <circle key={`${index}-${edge.from}-${edge.to}`} r="6" className="st-tour-dot">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path={path} />
                </circle>
              );
            })}
        </svg>
      </div>

      <div className="st-tour-panel" aria-live="polite">
        <h3 className="st-tour-title">{step.title}</h3>
        <p className="st-tour-caption">{step.caption}</p>
        {step.detail && <TourDetail detail={step.detail} />}
      </div>

      <ol className="st-tour-dots" aria-label="Steps">
        {steps.map((item, i) => (
          <li key={item.title}>
            <button
              type="button"
              className={i === index ? 'st-tour-dotbtn st-tour-dotbtn-on' : i < index ? 'st-tour-dotbtn st-tour-dotbtn-done' : 'st-tour-dotbtn'}
              onClick={() => goTo(i)}
              aria-label={`Step ${i + 1}: ${item.title}`}
              aria-current={i === index ? 'step' : undefined}
            />
          </li>
        ))}
      </ol>
      {tour.note && <figcaption className="text-sm text-muted">{tour.note}</figcaption>}
    </figure>
  );
}

function TourNode({ node, on }) {
  const lines = node.sub ? node.sub.split('|') : [];
  const titleY = lines.length === 0 ? node.y + BOX_HEIGHT / 2 + 5 : lines.length === 1 ? node.y + BOX_HEIGHT / 2 - 4 : node.y + 25;
  const cx = node.x + node.w / 2;
  return (
    <g className={`sd-node sd-${node.kind}${on ? ' st-tour-on' : ' st-tour-dim'}`} data-testid={on ? 'tour-node-on' : undefined}>
      {on && <rect x={node.x - 6} y={node.y - 6} width={node.w + 12} height={BOX_HEIGHT + 12} rx="14" className="st-tour-glow" />}
      <rect x={node.x} y={node.y} width={node.w} height={BOX_HEIGHT} rx="10" className="sd-box" />
      {node.kind === 'key' && <rect x={node.x + 4} y={node.y + 4} width={node.w - 8} height={BOX_HEIGHT - 8} rx="7" className="sd-key-ring" />}
      {node.kind === 'store' && <path d={`M${node.x + 1} ${node.y + 10}H${node.x + node.w - 1}`} className="sd-store-lid" />}
      <text x={cx} y={titleY} textAnchor="middle" className="sd-title">
        {node.title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={cx} y={titleY + 18 + i * 15} textAnchor="middle" className="sd-sub">
          {line}
        </text>
      ))}
    </g>
  );
}

// What happened at this step, in one of four shapes.
function TourDetail({ detail }) {
  if (detail.kind === 'log') {
    return (
      <div className="st-tour-log">
        {detail.lines.map((line, i) => (
          <p key={i} style={{ animationDelay: `${0.25 + i * 0.45}s` }}>
            {line.tag && <span className="st-tour-tag">{line.tag}</span>}
            {line.text}
          </p>
        ))}
      </div>
    );
  }
  if (detail.kind === 'checks') {
    return (
      <ul className="st-tour-checks">
        {detail.items.map((item, i) => (
          <li key={i} className={item.ok ? 'st-tour-ok' : 'st-tour-no'} style={{ animationDelay: `${0.25 + i * 0.45}s` }}>
            <span aria-hidden="true">{item.ok ? '✓' : '✕'}</span>
            <span className="sr-only">{item.ok ? 'Passed: ' : 'Refused: '}</span>
            {item.text}
          </li>
        ))}
      </ul>
    );
  }
  if (detail.kind === 'quote') {
    return (
      <blockquote className="st-tour-quote">
        {detail.from && <p className="st-tour-from">{detail.from}</p>}
        <p>{detail.text}</p>
      </blockquote>
    );
  }
  return (
    <dl className="st-tour-facts">
      {detail.items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
