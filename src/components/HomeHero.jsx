import { Link } from 'react-router';
import HeroScene from './HeroScene';

/**
 * The first screen of the home page: one full screen of royal blue holding the headline, two
 * lines on AgentOps, the two buttons and the moving picture. Copy comes from home.hero.
 */
export default function HomeHero({ hero }) {
  return (
    <section aria-labelledby="home-heading" className="st-hero">
      <div className="st-wrap st-hero-copy">
        <h1 id="home-heading">{hero.heading}</h1>
        <div className="st-hero-side">
          <p className="st-hero-sub">{hero.sub}</p>
          <div className="st-cta">
            <Link to={hero.primaryTo} className="st-btn st-btn-light">
              {hero.primaryCta}
            </Link>
            <a
              href={hero.codeHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${hero.codeCta}: AgentOps on GitHub, public repository`}
              className="st-btn st-btn-ghost"
            >
              {hero.codeCta}
            </a>
          </div>
        </div>
      </div>
      <HeroScene scene={hero.scene} />
    </section>
  );
}
