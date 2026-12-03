// The "/" route: the full-screen hero, About with How I work, the three lead case studies with
// the button to all of them, the experience and the contact footer, composed from the data
// module. useScrollToHashTarget makes a link such as /#about or /#experience land on the right
// section; React Router does not scroll to hashes on its own.
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { portfolioData } from '../data/portfolioData';
import { prefersReducedMotion } from '../prefersReducedMotion';
import AboutSection from '../components/AboutSection';
import CaseStudyCards from '../components/CaseStudyCards';
import ContactFooter from '../components/ContactFooter';
import ExperienceSection from '../components/ExperienceSection';
import HomeHero from '../components/HomeHero';

export default function HomePage() {
  useScrollToHashTarget();
  const { home, caseStudies } = portfolioData;
  const intro = home.caseStudiesIntro;
  const featured = intro.featured.map((id) => caseStudies.find((study) => study.id === id));

  return (
    <>
      <main>
        <HomeHero hero={home.hero} />
        <AboutSection about={home.about} principles={home.principles} />

        <section id="work" aria-labelledby="work-heading" className="st-section st-section-band">
          <div className="st-wrap">
            <div className="st-sec-head">
              <div>
                <p className="st-eyebrow">{intro.eyebrow}</p>
                <h2 id="work-heading" className="st-h2">
                  {intro.heading}
                </h2>
              </div>
              <Link to="/work" className="st-btn st-btn-royal">
                {intro.allLink}{' '}
                <span className="st-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
            <CaseStudyCards caseStudies={featured} linkText={intro.cardLink} />
          </div>
        </section>

        <ExperienceSection experience={home.experience} education={home.education} />
      </main>
      <ContactFooter />
    </>
  );
}

// Runs on mount and whenever the hash changes. A hash naming no element does nothing.
function useScrollToHashTarget() {
  const { hash, key } = useLocation();

  useEffect(() => {
    const targetId = targetIdFromHash(hash);
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    // 'auto' defers to CSS scroll-behavior, which src/index.css forces to instant under reduced motion.
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // `key` changes on every navigation, so clicking the same link again scrolls again.
  }, [hash, key]);
}

// The element id a url hash names, or '' when it names none. A malformed escape such as
// "#%E0%A4%A" makes decodeURIComponent throw; it cannot name an element, so it counts as none.
function targetIdFromHash(hash) {
  const encodedId = hash.replace(/^#/, '');
  if (!encodedId) return '';

  try {
    return decodeURIComponent(encodedId);
  } catch {
    return '';
  }
}
