import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { pageMetaFor } from '../pageMeta';
import Intro from './Intro';
import SiteBar from './SiteBar';
import SiteHeader from './SiteHeader';

/**
 * The frame around every route: the opening on the home page, the name at the top, the page's own
 * content and the bar at the bottom. Each page renders its own <main>.
 */
export default function SiteLayout() {
  const { pathname } = useLocation();
  usePageTitle(pathname);
  useScrollToTopOnNewPage();

  return (
    <div className="min-h-screen bg-page font-sans text-ink antialiased selection:bg-ink selection:text-on-ink">
      {pathname === '/' && <Intro />}
      <SiteHeader />
      <Outlet />
      <SiteBar />
    </div>
  );
}

// The tab title follows route changes, sourced from the same per-route meta the prerender
// script uses for the built page's <title> (src/pageMeta.js).
function usePageTitle(pathname) {
  useEffect(() => {
    document.title = pageMetaFor(pathname).title;
  }, [pathname]);
}

// Arriving at a different page, by a link or by the back and forward buttons, starts it at the
// top (owner, 2026-12-09). A link with a hash is left to the page that owns the hash.
function useScrollToTopOnNewPage() {
  const { pathname, hash } = useLocation();
  const shownPathname = useRef(pathname);

  useEffect(() => {
    // Only a change of page counts; a hash change on the same page is not one.
    if (shownPathname.current === pathname) return;
    shownPathname.current = pathname;

    if (hash) return;
    window.scrollTo(0, 0);
    // The browser may restore its saved place just after a back or forward step; top wins.
    const frame = requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);
}
