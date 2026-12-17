// The "/" route: who he is in two short paragraphs, with the AgentOps picture playing to the
// right on a wide screen and faintly behind the text on a phone. Everything else is one tab away
// in the bottom bar.
import { portfolioData } from '../data/portfolioData';
import ContactLinks from '../components/ContactLinks';
import HeroScene from '../components/HeroScene';
import { Link } from 'react-router';

export default function HomePage() {
  const { about, hero } = portfolioData.home;

  return (
    <main className="st-home">
      <div className="st-home-scene">
        <HeroScene scene={hero.scene} />
        <Link className="st-scene-link" to={hero.primaryTo}>
          <span className="st-dot" aria-hidden="true" />
          <b>{hero.sceneLink.name}</b>
          <span>{hero.sceneLink.text}</span>
          <span className="st-scene-link-arrow" aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="st-home-copy">
        <h1 className="st-rise">{about.heading}</h1>
        {about.paragraphs.map((paragraph, index) => (
          <p key={paragraph} className="st-rise" style={{ '--d': index + 1 }}>
            {paragraph}
          </p>
        ))}
        <div className="st-home-links">
          <ContactLinks className="st-home-links-row" />
          <Link to="/about">More about me</Link>
        </div>
      </div>
    </main>
  );
}
