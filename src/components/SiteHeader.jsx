import { Link } from 'react-router';
import { portfolioData } from '../data/portfolioData';

/**
 * The top of every page: the name and title, top left, linking home. Nothing else sits up here;
 * the tabs, the links and "More about me" live in the bar at the bottom (owner, 2026-12-14).
 */
export default function SiteHeader() {
  const { personal } = portfolioData;

  return (
    <header className="st-head">
      <Link to="/" className="st-brand">
        <b>{personal.name}</b>
        <span className="st-mono">{personal.headerEyebrow}</span>
      </Link>
    </header>
  );
}
