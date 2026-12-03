import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../prefersReducedMotion';
import { startHeroScene } from './heroSceneDraw';

/**
 * The moving picture in the home hero: signals from an outage run into AgentOps along four
 * lanes and one line of resolved incidents runs out. Decorative, so the canvas is hidden from
 * assistive tech and `scene.description` says what it shows. It draws one still frame when the
 * visitor asks for reduced motion and pauses while off screen.
 */
export default function HeroScene({ scene }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const nodeRef = useRef(null);
  const chipsRef = useRef(null);
  const sideInRef = useRef(null);
  const sideOutRef = useRef(null);

  useEffect(() => {
    return startHeroScene(
      {
        stage: stageRef.current,
        canvas: canvasRef.current,
        node: nodeRef.current,
        chips: chipsRef.current,
        sideIn: sideInRef.current,
        sideOut: sideOutRef.current,
      },
      scene,
      prefersReducedMotion(),
    );
  }, [scene]);

  return (
    <div ref={stageRef} className="st-stage">
      <canvas ref={canvasRef} aria-hidden="true" />
      <span ref={sideInRef} className="st-side st-side-l" aria-hidden="true">
        <i />
        {scene.inLabel}
      </span>
      <span ref={sideOutRef} className="st-side st-side-r" aria-hidden="true">
        {scene.outLabel}
        <i />
      </span>
      <div ref={nodeRef} className="st-node" aria-hidden="true">
        <span className="st-halo" />
        <div className="st-disc">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="5" cy="12" r="2.5" />
            <circle cx="19" cy="5.5" r="2.5" />
            <circle cx="19" cy="18.5" r="2.5" />
            <path d="M7.3 11l9.4-4.4M7.3 13l9.4 4.4" />
          </svg>
        </div>
      </div>
      <div ref={chipsRef} className="st-chips" aria-hidden="true" />
      <p className="st-sr">{scene.description}</p>
    </div>
  );
}
