// Edge cases for the route table (E2, R127): a case-study page renders with a trailing slash,
// and an unknown slug renders the not-found page with links back to / and /work. The simulator,
// orb and telemetry cases this file used to carry are gone with those components (plan
// section 1); route coverage for every path lives in src/entryServer.test.jsx and
// src/hydration.test.jsx, which exercise the same route table through the server render.
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App';
import { portfolioData } from './data/portfolioData';

const { caseStudies } = portfolioData;

function renderAppAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('route table (E2)', () => {
  it('renders the case study for a slug with a trailing slash, the same as without one', () => {
    renderAppAt('/work/clearledger/');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      caseStudies.find((study) => study.id === 'clearledger').title,
    );
  });

  it('renders the not-found page for an unknown slug, with the tabs to / and /work still in reach', () => {
    renderAppAt('/work/no-such');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Page not found');
    const tabs = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(tabs.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(tabs.getByRole('link', { name: 'Case studies' })).toHaveAttribute('href', '/work');
  });
});
