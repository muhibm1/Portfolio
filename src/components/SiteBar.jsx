import { Link, useLocation } from 'react-router';
import ContactLinks from './ContactLinks';
import { portfolioData } from '../data/portfolioData';
import { isCurrentTab, TABS } from './siteTabs';

/**
 * The bar at the bottom of every page: "More about me" on the left (only once that page has real
 * content, see `aboutPage.linkInBar`), the three tabs in the middle and LinkedIn, GitHub and
 * email on the right. On a phone only the tabs show; the home page
 * carries the links there.
 */
export default function SiteBar() {
  const { pathname } = useLocation();

  return (
    <footer className="st-bar">
      {portfolioData.home.aboutPage.linkInBar ? (
        <Link to="/about" className="st-mono st-bar-more">
          More about me
        </Link>
      ) : (
        <span className="st-bar-more" aria-hidden="true" />
      )}
      <nav aria-label="Main" className="st-tabs">
        {TABS.map((tab) => (
          <Link key={tab.to} to={tab.to} aria-current={isCurrentTab(tab.to, pathname) ? 'page' : undefined}>
            {tab.label}
          </Link>
        ))}
      </nav>
      <ContactLinks className="st-mono st-bar-links" />
    </footer>
  );
}
