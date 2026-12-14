import { Link, useLocation } from 'react-router';
import ContactLinks from './ContactLinks';
import { isCurrentTab, TABS } from './siteTabs';

/**
 * The bar at the bottom of every page: "More about me" on the left, the three tabs in the middle
 * and LinkedIn, GitHub and email on the right. On a phone only the tabs show; the home page
 * carries the links there.
 */
export default function SiteBar() {
  const { pathname } = useLocation();

  return (
    <footer className="st-bar">
      <Link to="/about" className="st-mono st-bar-more">
        More about me
      </Link>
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
