// Anonymous visit counting (owner, 2026-12-26). Sends page views, clicks on the site's own links
// and buttons, and time and scroll depth per page to the owner's own database. No cookies, no
// visitor id kept in the browser, nothing typed or said, and no third-party script. The rules it
// must keep are in analytics/README.md. main.jsx starts it once; nothing runs while prerendering.

const ENDPOINT = 'https://tvlgjvflbbgyrjeofxyp.supabase.co/functions/v1/collect';
const LIVE_HOST = 'muhibm1.github.io';
const OFF_KEY = 'count-visits';
const listeners = new Set();

/** True unless this browser turned counting off or sends a privacy signal. */
export function countingAllowed() {
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return false;
  return !turnedOffHere();
}

/** Whether counting was turned off in this browser. */
export function turnedOffHere() {
  try {
    return localStorage.getItem(OFF_KEY) === 'off';
  } catch {
    return false;
  }
}

/** Turns counting on or off for this browser. The "off" note is the only thing ever stored. */
export function setCounting(on) {
  try {
    if (on) localStorage.removeItem(OFF_KEY);
    else localStorage.setItem(OFF_KEY, 'off');
  } catch {
    // Storage is refused; the choice cannot be kept.
  }
  listeners.forEach((listener) => listener());
}

/** Calls `listener` whenever the choice changes. Returns a function that stops it. */
export function onCountingChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The name a click is stored under: a link's destination or a button's own label. */
export function clickTarget(element) {
  const link = element.closest('a[href]');
  if (link) {
    if (link.protocol === 'mailto:') return 'email';
    if (link.origin === window.location.origin) return null; // Shows up as the next page view.
    return clean(`${link.hostname.replace(/^www\./, '')}${link.pathname}`);
  }
  const button = element.closest('button');
  return button ? clean(button.getAttribute('aria-label') || button.textContent) : null;
}

function clean(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9 ._/-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[^a-z0-9]+/, '')
      .slice(0, 80)
      .replace(/[ /]+$/, '') || null
  );
}

/** The site page for an address, without the /Portfolio prefix, a query or a trailing slash. */
export function pagePath(pathname, basename) {
  const inside = pathname.startsWith(basename) ? pathname.slice(basename.length) : pathname;
  return inside.replace(/\/+$/, '') || '/';
}

/** Starts counting on the live site. Returns a function that stops it. */
export function startCounting(basename, { host = window.location.hostname } = {}) {
  const choice = new URLSearchParams(window.location.search).get('count');
  if (choice === 'off' || choice === 'on') setCounting(choice === 'on');
  if (host !== LIVE_HOST || navigator.webdriver) return () => {};

  let path = null;
  let visibleSince = null;
  let visibleTime = 0;
  let deepest = 0;

  const send = (event) => {
    if (!countingAllowed()) return;
    // A plain-text beacon needs no permission request first and survives the page closing.
    navigator.sendBeacon?.(ENDPOINT, JSON.stringify({ path, device: device(), ...event }));
  };

  const noteScroll = () => {
    const { scrollHeight } = document.documentElement;
    if (scrollHeight > 0) {
      deepest = Math.max(deepest, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / scrollHeight) * 100)));
    }
  };

  const pauseClock = () => {
    if (visibleSince !== null) visibleTime += Date.now() - visibleSince;
    visibleSince = null;
  };
  const resumeClock = () => {
    visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
  };

  // Sends the time since the last report, so a visitor who comes back to the tab adds to it.
  const reportTime = () => {
    pauseClock();
    const seconds = Math.round(visibleTime / 1000);
    if (path !== null && seconds > 0) send({ kind: 'leave', seconds, scroll: deepest });
    visibleTime = 0;
  };

  const showPage = (isFirst) => {
    const next = pagePath(window.location.pathname, basename);
    if (next === path) return;
    reportTime();
    path = next;
    deepest = 0;
    // Once the new page is laid out, count what shows without scrolling.
    setTimeout(noteScroll, 500);
    resumeClock();
    send({ kind: 'view', referrer: isFirst ? referrerHost() : null });
  };

  const onClick = (event) => {
    const target = event.target instanceof Element ? clickTarget(event.target) : null;
    if (target) send({ kind: 'click', target });
  };
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') reportTime();
    else resumeClock();
  };

  // The router announces no page changes outside React, so the title it sets on each is the cue.
  const pageChanges = new MutationObserver(() => showPage(false));
  pageChanges.observe(document.head, { subtree: true, childList: true, characterData: true });
  document.addEventListener('click', onClick, true);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('scroll', noteScroll, { passive: true });
  showPage(true);

  return () => {
    pageChanges.disconnect();
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('scroll', noteScroll);
  };
}

// Only the site a visitor came from, never the page or search on it.
function referrerHost() {
  try {
    const { hostname } = new URL(document.referrer);
    return hostname === window.location.hostname ? null : hostname;
  } catch {
    return null;
  }
}

function device() {
  if (window.innerWidth < 600) return 'phone';
  return window.innerWidth < 1000 && navigator.maxTouchPoints > 0 ? 'tablet' : 'computer';
}
