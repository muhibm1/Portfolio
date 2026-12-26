import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import SiteLayout from '../components/SiteLayout';
import HomePage from './HomePage';

// G6, G12. Mounted inside SiteLayout, the way the site's route table does. The page is the
// owner's 2026-12-14 redesign: the About heading and its two paragraphs, with the AgentOps
// picture beside them. Case studies and Experience are tabs of their own; no button repeats them.
describe('HomePage', () => {
  const { home, personal } = portfolioData;

  it('opens on the About heading as the one h1, with its two paragraphs', () => {
    renderHomePage();

    const headings = within(screen.getByRole('main')).getAllByRole('heading');
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveProperty('tagName', 'H1');
    expect(headings[0]).toHaveTextContent(home.about.heading);
    for (const paragraph of home.about.paragraphs) expect(screen.getByText(paragraph)).toBeInTheDocument();
  });

  it('holds the moving picture, hidden from assistive tech, with one sentence saying what it shows', () => {
    renderHomePage();

    const main = screen.getByRole('main');
    expect(main.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
    expect(within(main).getByText(home.hero.scene.description)).toHaveClass('st-sr');
  });

  it('adds no buttons to the case studies or the code; the tabs and the bar do that', () => {
    renderHomePage();

    const main = within(screen.getByRole('main'));
    expect(main.queryByRole('link', { name: /case stud/i })).toBeNull();
    expect(main.queryByRole('link', { name: /view the code/i })).toBeNull();
    expect(main.queryByRole('button')).toBeNull();
  });

  it('keeps LinkedIn, GitHub, email, Privacy and More about me in the page for phones, where the bar hides them', () => {
    renderHomePage();

    const row = within(screen.getByRole('main').querySelector('.st-home-links'));
    expect(row.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      personal.linkedin,
      personal.github,
      `mailto:${personal.email}`,
      '/privacy',
      '/about',
    ]);
  });

  it('has no resume control anywhere on the page', () => {
    renderHomePage();

    expect(screen.queryByRole('link', { name: /resume/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /resume/i })).toBeNull();
    expect(document.querySelector('a[href$=".pdf"]')).toBeNull();
  });

  it('never names the staffing firm, and writes no dash, in anything the page shows', () => {
    renderHomePage();

    const text = document.body.textContent;
    expect(text).not.toMatch(/\bTCS\b|\bTata\b/i);
    expect(text).not.toMatch(/[–—]/);
  });
});

function renderHomePage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
