import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { pageMetaFor } from '../pageMeta';
import SiteHeader from './SiteHeader';

/**
 * The frame around every route: the header, then the page's own content. Each page renders its
 * own <main> and, where it has one, its own footer, so the Outlet is not wrapped in either.
 */
export default function SiteLayout() {
  usePageTitle();
  useScrollToTopOnNewPage();

  return (
    <div className="min-h-screen bg-page font-sans text-ink antialiased selection:bg-ink selection:text-on-ink">
      <SiteHeader />
      <Outlet />
    </div>
  );
}

// The tab title follows route changes, sourced from the same per-route meta the prerender
// script uses for the built page's <title> (src/pageMeta.js).
function usePageTitle() {
  const { pathname } = useLocation();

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
