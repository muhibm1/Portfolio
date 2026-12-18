import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import WorkIndexPage from './WorkIndexPage';

const bannedNames = ['All', 'Case study', 'Project', 'Live demo'];
const { caseStudies, home } = portfolioData;

// The case studies tab (owner's redesign, 2026-12-14): every listed study as a tile in a grid,
// with no visible heading or lead, since the tab already says where the visitor is.
describe('WorkIndexPage', () => {
  it('names the page for assistive tech only, with no lead line', () => {
    renderWorkIndexAt('/work');

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Case studies');
    expect(heading).toHaveClass('st-sr');
    expect(screen.queryByText(home.caseStudiesIntro.lead)).toBeNull();
  });

  it('makes the first tile the light one and marks the three lead studies with the green dot', () => {
    renderWorkIndexAt('/work');

    const links = rowLinks();
    expect(links[0]).toHaveClass('st-tile-light');
    expect(links.slice(1).some((link) => link.classList.contains('st-tile-light'))).toBe(false);
    expect(links.map((link) => Boolean(link.querySelector('.st-dot')))).toEqual(
      links.map((_, index) => index < home.caseStudiesIntro.featured.length),
    );
  });

  it('lists every listed case study as one tile, the three the home page leads with first, then the rest in data order', () => {
    renderWorkIndexAt('/work');

    const hrefs = rowLinks().map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(expectedPaths());
    expect(hrefs.slice(0, 3)).toEqual(['/work/agentops', '/work/agent-access-gateway', '/work/casepilot']);
    expect(hrefs.filter((href) => !href.includes('#'))).toHaveLength(9);
  });

  it('gives Agent Harbor a tile after ClearLedger that opens the crash results in the study', () => {
    renderWorkIndexAt('/work');

    const links = rowLinks();
    const harbor = links[links.findIndex((link) => link.getAttribute('href') === '/work/clearledger') + 1];
    expect(within(harbor).getByRole('heading', { level: 2 })).toHaveTextContent('Agent Harbor');
    expect(harbor).toHaveAttribute('href', '/work/building-around-a-model#crash-safety');
    expect(harbor.querySelector('.st-stat b').textContent).toBe('474 of 478');
    const study = caseStudies.find((candidate) => candidate.id === 'building-around-a-model');
    expect(study.sections.some((section) => section.id === 'crash-safety')).toBe(true);
  });

  it('shows each tile\'s name, tags, summary and figure, and gives no tile to an unlisted study', () => {
    renderWorkIndexAt('/work');

    for (const study of caseStudies) {
      const link = rowLinks().find((candidate) => candidate.getAttribute('href') === `/work/${study.id}`);
      if (study.listed === false) {
        expect(link, study.id).toBeUndefined();
        continue;
      }
      expect(within(link).getByRole('heading', { level: 2 })).toHaveTextContent(study.row.name);
      expect(within(link).getByText(study.row.tags)).toBeInTheDocument();
      expect(within(link).getByText(study.row.summary)).toBeInTheDocument();
      expect(within(link).getByText(study.row.stat.label)).toBeInTheDocument();
    }
  });

  it('renders the same tiles regardless of a ?type= address, with no filter control', () => {
    renderWorkIndexAt('/work?type=demo');

    expect(rowLinks().map((link) => link.getAttribute('href'))).toEqual(expectedPaths());
    for (const name of bannedNames) {
      expect(screen.queryByRole('button', { name })).toBeNull();
    }
  });
});

function rowLinks() {
  return within(screen.getByRole('main')).getAllByRole('link');
}

function expectedPaths() {
  const lead = home.caseStudiesIntro.featured;
  const others = caseStudies.filter((study) => study.listed !== false && !lead.includes(study.id));
  const rest = [...others.filter((study) => study.home !== 'study'), ...others.filter((study) => study.home === 'study')].map((study) => study.id);
  const paths = [];
  for (const id of [...lead, ...rest]) {
    paths.push(`/work/${id}`);
    if (id === 'clearledger') paths.push('/work/building-around-a-model#crash-safety');
  }
  return paths;
}

function renderWorkIndexAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <WorkIndexPage />
    </MemoryRouter>,
  );
}
