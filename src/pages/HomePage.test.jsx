import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import SiteLayout from '../components/SiteLayout';
import HomePage from './HomePage';

// G6, G12. Mounted inside SiteLayout, the way the site's route table does. The page is the
// owner's 2026-12-03 redesign: a full-screen hero on AgentOps, About with How I work, the three
// lead case studies with a button to all of them, Experience from the resume, then Contact.
describe('HomePage', () => {
  const { home, personal, caseStudies } = portfolioData;

  it('renders the hero heading and its two lines on AgentOps', () => {
    renderHomePage();

    expect(screen.getByRole('heading', { level: 1, name: 'AI agents teams can trust.' })).toBeInTheDocument();
    expect(screen.getByText(home.hero.sub)).toBeInTheDocument();
    expect(home.hero.sub).toBe(
      'AgentOps investigates an outage, proposes a fix with evidence, and waits for a person to approve.',
    );
  });

  it('gives the hero two buttons: the AgentOps case study, and its public code in a new tab', () => {
    renderHomePage();

    const hero = within(screen.getByRole('heading', { level: 1 }).closest('section'));
    const links = hero.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(hero.getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', '/work/agentops');
    const code = hero.getByRole('link', { name: /View the code/ });
    expect(code).toHaveAttribute('href', personal.repositories.agentops);
    expect(code).toHaveAttribute('target', '_blank');
    expect(code).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('holds the moving picture in the hero, hidden from assistive tech, with one sentence saying what it shows', () => {
    renderHomePage();

    const hero = screen.getByRole('heading', { level: 1 }).closest('section');
    expect(hero.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
    expect(within(hero).getByText(home.hero.scene.description)).toBeInTheDocument();
  });

  it('shows no trusted-by line, customer logos, eyebrow or caption in the hero', () => {
    renderHomePage();

    const hero = screen.getByRole('heading', { level: 1 }).closest('section');
    expect(hero.querySelectorAll('img')).toHaveLength(0);
    expect(within(hero).queryByText(/trusted by/i)).toBeNull();
    expect(hero.querySelectorAll('p:not(.st-sr)')).toHaveLength(1);
  });

  it('shows no AgentOps replay on the home page', () => {
    renderHomePage();

    expect(screen.queryByRole('region', { name: /replay/i })).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('orders the sections hero, About, case studies, Experience, Contact', () => {
    renderHomePage();

    const order = [
      screen.getByRole('heading', { level: 1 }),
      document.getElementById('about'),
      document.getElementById('work'),
      document.getElementById('experience'),
      document.getElementById('contact'),
    ];
    for (const element of order) expect(element).not.toBeNull();
    for (let index = 0; index < order.length - 1; index += 1) {
      expect(order[index].compareDocumentPosition(order[index + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('renders About and How I work in the same section, with the four principles', () => {
    renderHomePage();

    const about = within(document.getElementById('about'));
    expect(about.getByRole('heading', { level: 2, name: home.about.heading })).toBeInTheDocument();
    for (const paragraph of home.about.paragraphs) expect(about.getByText(paragraph)).toBeInTheDocument();
    expect(about.getByRole('heading', { level: 2, name: 'How I work' })).toBeInTheDocument();
    expect(about.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Find the step everyone waits on',
      "Connect what's already there",
      'Put the rules in code',
      'Measure before claiming',
    ]);
    for (const item of home.principles.items) expect(about.getByText(item.text)).toBeInTheDocument();
  });

  it('shows three case study cards, AgentOps, Agent Access Gateway and CasePilot, and no other study', () => {
    renderHomePage();

    const work = document.getElementById('work');
    const cardLinks = [...work.querySelectorAll('a.st-card')].map((link) => link.getAttribute('href'));
    expect(cardLinks).toEqual(['/work/agentops', '/work/agent-access-gateway', '/work/casepilot']);
    for (const study of caseStudies) {
      if (home.caseStudiesIntro.featured.includes(study.id)) continue;
      expect(work.querySelector(`a[href="/work/${study.id}"]`), study.id).toBeNull();
    }
  });

  it('puts one clear button to the dedicated case studies page beside the section heading', () => {
    renderHomePage();

    const work = within(document.getElementById('work'));
    expect(work.getByRole('heading', { level: 2, name: home.caseStudiesIntro.heading })).toBeInTheDocument();
    const all = work.getByRole('link', { name: /All case studies/ });
    expect(all).toHaveAttribute('href', '/work');
    expect(all).toHaveClass('st-btn-royal');
  });

  it('shows no standalone card for Flywheel, Fathom, SourceLens or Foothold (owner brief 2026-11-24)', () => {
    renderHomePage();

    for (const name of ['Flywheel', 'Fathom', 'SourceLens', 'Foothold']) {
      expect(screen.queryByRole('heading', { name: new RegExp(name) })).toBeNull();
    }
  });

  it('renders the four experience roles from the resume, the first one open', () => {
    renderHomePage();

    const experience = document.getElementById('experience');
    const headings = within(experience).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(headings).toEqual([
      'Data Engineer · Apple Maps',
      'Software Engineer · Neural Newsletters',
      'AI Instructor · edX',
      'Software Consultant · Freelance',
    ]);
    const roles = [...experience.querySelectorAll('details')];
    expect(roles.map((role) => role.open)).toEqual([true, false, false, false]);
  });

  it('writes every highlight into the page, labelled where the resume labels it, so a closed role is still readable without script', () => {
    renderHomePage();

    const experience = document.getElementById('experience');
    for (const role of home.experience.roles) {
      for (const highlight of role.highlights) {
        expect(experience.textContent).toContain(highlight.text);
        if (highlight.label) expect(experience.textContent).toContain(`${highlight.label}: ${highlight.text}`);
      }
    }
    expect([...experience.querySelectorAll('li b')].map((label) => label.textContent.trim())).toEqual([
      'Decision Support Agent:',
      'Enterprise Integration:',
      'Reliability:',
      'Automation:',
      'Pipeline Recovery:',
      'Performance:',
    ]);
  });

  it('shows both degrees under the roles, one per line', () => {
    renderHomePage();

    const line = document.querySelector('#experience .st-edu');
    expect(line).toHaveTextContent('B.S. Computer Science · UT Dallas · 2022');
    expect(line).toHaveTextContent('A.A.S. Business Admin · Austin Community College · 2020');
  });

  it('keeps a single h1 first, with every other heading an h2 or h3 and no level skipped', () => {
    renderHomePage();

    const levels = screen.getAllByRole('heading').map((heading) => Number(heading.tagName[1]));

    expect(levels[0]).toBe(1);
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels.slice(1).every((level) => level === 2 || level === 3)).toBe(true);
    expect(levels[1]).toBe(2);
  });

  it('ends with the contact footer: the heading, then email, LinkedIn and GitHub', () => {
    renderHomePage();

    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('heading', { level: 2, name: home.contact.heading })).toBeInTheDocument();
    expect(footer.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      `mailto:${personal.email}`,
      personal.linkedin,
      personal.github,
    ]);
    expect(footer.getByText(personal.location)).toBeInTheDocument();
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
          <Route path="work/:slug" element={<div>Stub outlet</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
