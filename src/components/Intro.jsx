import { Fragment, useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { prefersReducedMotion } from '../prefersReducedMotion';

// The opening plays once per visit to the site, on the first page the visitor lands on.
let played = false;

const COUNT_MS = 1500;
const LEAVE_MS = 2700;

/**
 * The opening on the home page: a short line fills while a counter runs from 000 to 100 and the
 * name rises out of a blur, then the whole screen fades into the page. It is decorative and
 * hidden from assistive tech. A click or any key skips it, reduced motion hides it, and the
 * stylesheet fades it on its own if script never runs.
 */
export default function Intro() {
  const { personal } = portfolioData;
  const [show] = useState(() => !played);
  const [gone, setGone] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!show) return undefined;
    played = true;
    // Under reduced motion the stylesheet never shows the opening at all.
    if (prefersReducedMotion()) return undefined;

    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const share = Math.min(1, (now - start) / COUNT_MS);
      setCount(Math.round(share * 100));
      if (share < 1) frame = requestAnimationFrame(tick);
    });
    const leave = () => setGone(true);
    const timer = setTimeout(leave, LEAVE_MS);
    window.addEventListener('keydown', leave);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener('keydown', leave);
    };
  }, [show]);

  if (!show) return null;

  let letter = 0;
  return (
    <div className="st-intro" data-gone={gone} aria-hidden="true" onClick={() => setGone(true)}>
      <div className="st-intro-box">
        <p className="st-intro-name">
          {personal.name.split(' ').map((word, wordIndex) => (
            <Fragment key={word}>
              {/* The space sits between the words, so a narrow screen breaks the name there. */}
              {wordIndex > 0 && ' '}
              <em>
                {[...word].map((character) => {
                  letter += 1;
                  return (
                    <span key={letter} style={{ '--i': letter }}>
                      {character}
                    </span>
                  );
                })}
              </em>
            </Fragment>
          ))}
        </p>
        <p className="st-mono st-intro-title">{personal.headerEyebrow}</p>
        <div className="st-intro-load">
          <span className="st-intro-line">
            <i />
          </span>
          <span className="st-intro-count">{String(count).padStart(3, '0')}</span>
        </div>
      </div>
    </div>
  );
}
