// The three tabs in the bottom bar, in order. A tab is current on its own path and, for Case
// studies, on every case study under it.
export const TABS = [
  { label: 'Home', to: '/' },
  { label: 'Case studies', to: '/work' },
  { label: 'Experience', to: '/experience' },
];

/** True when `to` is the tab for `pathname`. A trailing slash names the same page. */
export function isCurrentTab(to, pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  if (to === '/') return path === '/';
  return path === to || path.startsWith(`${to}/`);
}
