import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';
import { portfolioData } from '../data/portfolioData';
import { pageMetaFor } from '../pageMeta';
import SiteLayout from './SiteLayout';

// G8. SiteHeader renders inside SiteLayout, so these tests mount SiteLayout with a stub outlet.
// The header is the owner's 2026-12-03 redesign: name and title on the left, three links in the
// centre, a GitHub link on the right (owner, 2026-12-09), and no theme switch.
describe('SiteHeader', () => {
  afterEach(() => {
    document.documentElement.style.removeProperty('--headh');
  });

  it.each(['/', '/work', '/work/agentops'])('shows Case studies, Experience and Contact, in that order, on %s', (path) => {
    renderSiteLayoutAt(path);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Case studies', '/work'],
      ['Experience', '/#experience'],
      ['Contact', '#contact'],
    ]);
  });

  it('shows the name with the resume title under it, as one link to About on the home page', () => {
    renderSiteLayoutAt('/work');

    const banner = within(screen.getByRole('banner'));
    const nameLink = banner.getByRole('link', { name: /Muhammad Muhibullah/ });
    expect(nameLink).toHaveAttribute('href', '/#about');
    expect(nameLink).toHaveTextContent('Data Engineer | AI Solutions Deployment');
    expect(portfolioData.personal.headerEyebrow).toBe('Data Engineer | AI Solutions Deployment');
  });

  it('carries a GitHub link labelled GitHub on the right, no email link and no theme switch', () => {
    renderSiteLayoutAt('/');

    const banner = screen.getByRole('banner');
    const github = within(banner).getByRole('link', { name: 'GitHub' });
    expect(github).toHaveAttribute('href', portfolioData.personal.github);
    expect(github).toHaveTextContent(/^GitHub$/);
    expect(banner.querySelectorAll('a[href*="github.com"]')).toHaveLength(1);
    expect(banner.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);
    expect(within(banner).queryByRole('button')).toBeNull();
    expect(within(banner).getAllByRole('link')).toHaveLength(5);
  });

  it('is clear at the top of the page and turns solid once the page scrolls', () => {
    renderSiteLayoutAt('/');
    const banner = screen.getByRole('banner');
    expect(banner).toHaveAttribute('data-scrolled', 'false');

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 120, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(banner).toHaveAttribute('data-scrolled', 'true');

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(banner).toHaveAttribute('data-scrolled', 'false');
  });

  it('publishes its height as --headh, so the blue band of each page can sit under it', () => {
    renderSiteLayoutAt('/');

    expect(document.documentElement.style.getPropertyValue('--headh')).toMatch(/^\d+px$/);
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
