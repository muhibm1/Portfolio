import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { portfolioData } from '../data/portfolioData';
import { pageMetaFor } from '../pageMeta';
import { isCurrentTab } from './siteTabs';
import SiteLayout from './SiteLayout';

const { personal } = portfolioData;

// The frame of the owner's 2026-12-14 redesign: the name and title alone at the top; at the
// bottom "More about me", the three tabs and LinkedIn, GitHub and email. Nothing is shown twice.
describe('SiteHeader', () => {
  it('shows the name with the resume title beside it, as one link home, and nothing else', () => {
    renderSiteLayoutAt('/work');

    const banner = within(screen.getByRole('banner'));
    const nameLink = banner.getByRole('link', { name: /Muhammad Muhibullah/ });
    expect(nameLink).toHaveAttribute('href', '/');
    expect(nameLink).toHaveTextContent('Data Engineer | AI Solutions Deployment');
    expect(personal.headerEyebrow).toBe('Data Engineer | AI Solutions Deployment');
    expect(banner.getAllByRole('link')).toHaveLength(1);
    expect(banner.queryByRole('navigation')).toBeNull();
  });

  it('sets the tab title from the page meta on every route', () => {
    render(
      <MemoryRouter initialEntries={['/work']}>
        <App />
      </MemoryRouter>,
    );

    expect(document.title).toBe(pageMetaFor('/work').title);
  });
});

describe('SiteBar', () => {
  it.each([
    ['/', 'Home'],
    ['/work', 'Case studies'],
    ['/work/agentops', 'Case studies'],
    ['/experience', 'Experience'],
    ['/about', null],
  ])('shows Home, Case studies and Experience in that order on %s, marking %s as current', (path, current) => {
    renderSiteLayoutAt(path);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    const links = nav.getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Home', '/'],
      ['Case studies', '/work'],
      ['Experience', '/experience'],
    ]);
    expect(links.filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)).toEqual(
      current ? [current] : [],
    );
  });

  it('carries More about me only once that page is written, then LinkedIn, GitHub and email once each, all in the bar', () => {
    renderSiteLayoutAt('/');

    const bar = within(screen.getByRole('contentinfo'));
    if (portfolioData.home.aboutPage.linkInBar) {
      expect(bar.getByRole('link', { name: 'More about me' })).toHaveAttribute('href', '/about');
    } else {
      expect(bar.queryByRole('link', { name: 'More about me' })).toBeNull();
    }
    expect(bar.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', personal.linkedin);
    expect(bar.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', personal.github);
    expect(bar.getByRole('link', { name: 'Email' })).toHaveAttribute('href', `mailto:${personal.email}`);
    for (const name of ['LinkedIn', 'GitHub']) {
      expect(bar.getByRole('link', { name })).toHaveAttribute('target', '_blank');
      expect(bar.getByRole('link', { name })).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(document.querySelectorAll(`a[href="${personal.github}"]`)).toHaveLength(1);
  });

  it('treats a trailing slash as the same page', () => {
    expect(isCurrentTab('/work', '/work/')).toBe(true);
    expect(isCurrentTab('/', '/work')).toBe(false);
    expect(isCurrentTab('/work', '/workshop')).toBe(false);
  });
});

describe('Intro', () => {
  it('plays on the home page only, hidden from assistive tech, and leaves on a click', async () => {
    vi.resetModules();
    const { default: FreshLayout } = await import('./SiteLayout');
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<FreshLayout />}>
            <Route path="*" element={<main>page</main>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    const intro = document.querySelector('.st-intro');
    expect(intro).not.toBeNull();
    expect(intro).toHaveAttribute('aria-hidden', 'true');
    expect(intro).toHaveTextContent(personal.name);
    act(() => {
      fireEvent.click(intro);
    });
    expect(intro).toHaveAttribute('data-gone', 'true');
  });

  it('does not play on any other page', async () => {
    vi.resetModules();
    const { default: FreshLayout } = await import('./SiteLayout');
    render(
      <MemoryRouter initialEntries={['/work']}>
        <Routes>
          <Route element={<FreshLayout />}>
            <Route path="*" element={<main>page</main>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(document.querySelector('.st-intro')).toBeNull();
  });
});

function renderSiteLayoutAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="*" element={<main>page</main>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
