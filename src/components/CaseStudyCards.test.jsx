import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import CaseStudyCards from './CaseStudyCards';

const { caseStudies, home } = portfolioData;
const featured = home.caseStudiesIntro.featured.map((id) => caseStudies.find((study) => study.id === id));

// The home page's three cards (owner's order, 2026-12-05): AgentOps, Agent Access Gateway, CasePilot.
describe('CaseStudyCards', () => {
  it('renders one card per study it is given, in order, each a single link to its page', () => {
    renderCards();

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/work/agentops', '/work/agent-access-gateway', '/work/casepilot']);
    for (const link of links) expect(link.querySelector('a')).toBeNull();
  });

  it('shows each card\'s tags, short name, summary and the read label from its row', () => {
    renderCards();

    for (const study of featured) {
      const card = within(screen.getByRole('link', { name: new RegExp(`${study.row.name}`) }));
      expect(card.getByRole('heading', { level: 3 })).toHaveTextContent(study.row.name);
      expect(card.getByText(study.row.tags)).toBeInTheDocument();
      expect(card.getByText(study.row.summary)).toBeInTheDocument();
      expect(card.getByText('Read case study')).toBeInTheDocument();
    }
  });

  it('shows one figure per card: 299 of 300, 149 of 150 and 39 of 40, each with what it counts', () => {
    renderCards();

    const figures = screen.getAllByRole('link').map((link) => link.querySelector('.st-stat b').textContent);
    expect(figures).toEqual(['299 of 300', '149 of 150', '39 of 40']);
    for (const study of featured) expect(screen.getByText(study.row.stat.label)).toBeInTheDocument();
  });

  it('links to no repository and no outside site from a card', () => {
    const { container } = renderCards();

    expect(container.querySelectorAll('a[href^="http"]')).toHaveLength(0);
    expect(container.querySelectorAll('a[target="_blank"]')).toHaveLength(0);
  });

  it('gives every listed case study a row with a name, tags, a summary and a figure, and none to an unlisted one', () => {
    for (const study of caseStudies) {
      if (study.listed === false) {
        expect(study.row, study.id).toBeUndefined();
        continue;
      }
      expect(study.row.name, study.id).toEqual(expect.any(String));
      expect(study.row.tags, study.id).toEqual(expect.any(String));
      expect(study.row.summary.length, study.id).toBeLessThanOrEqual(170);
      expect(study.row.stat.value, study.id).toEqual(expect.any(String));
      expect(study.row.stat.label, study.id).toEqual(expect.any(String));
    }
  });

  it('writes no dash in any row and no banned word', () => {
    const rows = [...caseStudies.filter((study) => study.row).map((study) => study.row), ...home.caseStudiesIntro.extraRows];
    for (const row of rows) {
      const text = [row.name, row.tags, row.summary, row.stat.value, row.stat.rest ?? '', row.stat.label].join(' ');
      expect(text).not.toMatch(/[–—]|\bvia\b|\bmessy\b/i);
    }
  });
});

function renderCards() {
  return render(
    <MemoryRouter>
      <CaseStudyCards caseStudies={featured} linkText={home.caseStudiesIntro.cardLink} />
    </MemoryRouter>,
  );
}
