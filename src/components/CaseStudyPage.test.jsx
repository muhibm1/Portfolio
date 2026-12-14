// Tests the single-scroll case-study template (ADR 0006, R127, R135, R136). G10 and G11 read the
// data module directly so a wrong copy or a wrong block never passes silently.
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import CaseStudyPage from './CaseStudyPage';

const { caseStudies, personal } = portfolioData;

describe('CaseStudyPage', () => {
  afterEach(() => {
    vi.doUnmock('../data/portfolioData');
    vi.resetModules();
  });

  describe.each(caseStudies)('the $id case study (G10)', (study) => {
    it('renders the eyebrow, heading and lead', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      expect(screen.getByText(study.eyebrow)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: study.title })).toBeInTheDocument();
      expect(screen.getByText(study.intro)).toBeInTheDocument();
    });

    it('shows the at-a-glance labels, none of them My role', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      for (const item of study.atAGlance) {
        expect(screen.getByText(item.label)).toBeInTheDocument();
      }
      expect(study.atAGlance.length).toBeGreaterThanOrEqual(3);
      expect(study.atAGlance.map((item) => item.label)).not.toContain('My role');
    });

    it('shows one stat card per stat', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      for (const stat of study.stats) {
        expect(screen.getAllByText(stat.label).length).toBeGreaterThan(0);
      }
    });

    it('collapses the at-a-glance and stats grids to one column on mobile with no inline style', () => {
      const { container } = renderCaseStudyAt(`/work/${study.id}`);

      const atAGlanceGrid = screen.getByText(study.atAGlance[0].label).closest('div').parentElement;
      expect(atAGlanceGrid.style.gridTemplateColumns).toBe('');
      expect(atAGlanceGrid.className).toContain('grid-cols-1');
      expect(atAGlanceGrid.className).toContain('sm:grid-cols-2');
      expect(atAGlanceGrid.className).toContain(`md:grid-cols-${study.atAGlance.length}`);

      const gridsWithInlineStyle = container.querySelectorAll('[style*="grid-template-columns"]');
      expect(gridsWithInlineStyle).toHaveLength(0);
    });

    it('gives every "On this page" link an href matching a real section id', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      const onThisPageNav = screen.getByRole('navigation', { name: 'On this page' });
      const links = within(onThisPageNav).getAllByRole('link');
      expect(links).toHaveLength(study.sections.filter((section) => !section.hidden).length);
      for (const link of links) {
        const targetId = link.getAttribute('href').slice(1);
        expect(document.getElementById(targetId)).not.toBeNull();
      }
    });

    it('shows the callout text and no callout note or private-repository text, and never the word walkthrough (TG-07)', () => {
      const { container } = renderCaseStudyAt(`/work/${study.id}`);

      expect(screen.getByText(study.callout.text)).toBeInTheDocument();
      expect(study.callout.note).toBeUndefined();
      expect(container.textContent).not.toMatch(/private repository/i);
      // The walkthrough block was removed with the Atelier page (2026-12-14), so no page shows the word.
      expect(container.textContent).not.toMatch(/walkthrough/i);
    });

    it('shows the disclaimer only when the case study has one', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      if (study.disclaimer) {
        expect(screen.getByText(study.disclaimer)).toBeInTheDocument();
      }
    });

    it('shows the contact band heading', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      expect(screen.getByRole('heading', { name: study.contactHeading })).toBeInTheDocument();
    });

    it('never shows a tab role or the removed simulator link', () => {
      renderCaseStudyAt(`/work/${study.id}`);

      expect(screen.queryByRole('tab')).toBeNull();
      expect(screen.queryByText(/launch simulator/i)).toBeNull();
    });
  });

  // The WorkHorse page, the only one that carried a retired banner, was removed on 2026-10-25
  // (owner's request). The banner renderer stays, so it is checked on stub data.
  describe('a retired banner (owner brief 2026-10-21)', () => {
    it('shows the banner directly under the header band, with its link', async () => {
      const stubData = structuredClone(portfolioData);
      const stub = stubData.caseStudies.find((study) => study.id === 'clearledger');
      stub.banner = 'Retired October 2026. The newer work is on the work page.';
      stub.bannerLink = { text: 'work page', to: '/work' };

      vi.resetModules();
      vi.doMock('../data/portfolioData', () => ({ portfolioData: stubData }));
      const { default: StubCaseStudyPage } = await import('./CaseStudyPage');

      render(
        <MemoryRouter initialEntries={['/work/clearledger']}>
          <Routes>
            <Route path="/work/:slug" element={<StubCaseStudyPage />} />
          </Routes>
        </MemoryRouter>,
      );

      const note = screen.getByRole('note');
      expect(note).toHaveTextContent(stub.banner);
      expect(within(note).getByRole('link', { name: 'work page' })).toHaveAttribute('href', '/work');
      // The blue band has to be the first thing on the page, because the site header sits over it.
      expect(note.compareDocumentPosition(screen.getByRole('heading', { level: 1 })) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
      expect(note.compareDocumentPosition(screen.getByRole('heading', { level: 2, name: stub.sections.find((section) => !section.hidden).heading })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    // Fathom stopped being a standalone study on 2026-11-24, so no page carries a banner now.
    it('shows no banner on any page', () => {
      expect(caseStudies.filter((study) => study.banner).map((study) => study.id)).toEqual([]);
    });
  });

  // A study with no code link names its status in the header where the link would sit. The fair
  // baseline study is the one page that does this now.
  it('shows the fair baseline study\'s status in the header, with no code link', () => {
    const study = caseStudies.find((candidate) => candidate.id === 'building-around-a-model');
    renderCaseStudyAt('/work/building-around-a-model');

    expect(study.codeLink).toBeUndefined();
    expect(study.status).toBe('Written 24 November 2026');
    const status = screen.getByText(study.status);
    expect(status).toHaveClass('st-band-status');
    expect(status.closest('header')).not.toBeNull();
  });

  // The study (owner brief, 2026-11-24): the system-against-baseline chart, the Flywheel bars on
  // a fixed scale, the crash table and a numbered source list whose links open in a new tab.
  describe('the study page (owner brief 2026-11-24)', () => {
    it('shows every system next to its baseline, with small gaps marked as within noise', () => {
      renderCaseStudyAt('/work/building-around-a-model');

      const results = document.getElementById('results');
      expect(within(results).getByText('ClearLedger, companies M and N')).toBeInTheDocument();
      expect(within(results).getByText('+13.3 points')).toBeInTheDocument();
      expect(within(results).getByText('+4.5 points, within noise')).toBeInTheDocument();
      expect(within(results).getByText('-10 points')).toBeInTheDocument();
      expect(within(results).getAllByTestId('comparison-bar')).toHaveLength(12);
    });

    it('draws the Flywheel counts against their totals, not against the larger arm', () => {
      renderCaseStudyAt('/work/building-around-a-model');

      const widths = within(document.getElementById('fair-baseline'))
        .getAllByTestId('bar')
        .map((bar) => bar.style.width);
      expect(widths).toEqual(['97%', '62%', '90%', '100%']);
    });

    it('lists ten references, each opening its source in a new tab', () => {
      renderCaseStudyAt('/work/building-around-a-model');

      const items = within(document.getElementById('references')).getAllByRole('listitem');
      expect(items).toHaveLength(10);
      for (const item of items) {
        const link = within(item).getByRole('link');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(link.getAttribute('href')).toMatch(/^https?:\/\//);
      }
    });
  });

  const disclaimerSlugs = ['apple-decision-support-agent'];

  it.each(disclaimerSlugs)('shows a disclaimer on %s', (slug) => {
    const study = caseStudies.find((candidate) => candidate.id === slug);
    renderCaseStudyAt(`/work/${slug}`);

    expect(study.disclaimer).toBeTruthy();
    expect(screen.getByText(study.disclaimer)).toBeInTheDocument();
  });

  it.each(caseStudies.filter((study) => !disclaimerSlugs.includes(study.id)).map((study) => study.id))(
    'shows no disclaimer on %s',
    (slug) => {
      const study = caseStudies.find((candidate) => candidate.id === slug);
      renderCaseStudyAt(`/work/${slug}`);

      expect(study.disclaimer).toBeUndefined();
    },
  );

  const listed = caseStudies.filter((study) => study.listed !== false);

  it('links from the first listed case study back to the last listed one and on to the second', () => {
    renderCaseStudyAt(`/work/${listed[0].id}`);

    expect(prevLink()).toHaveAttribute('href', `/work/${listed[listed.length - 1].id}`);
    expect(nextLink()).toHaveAttribute('href', `/work/${listed[1].id}`);
  });

  it('links from the last listed case study on to the first', () => {
    renderCaseStudyAt(`/work/${listed[listed.length - 1].id}`);

    expect(nextLink()).toHaveAttribute('href', `/work/${listed[0].id}`);
  });

  it('points a middle case study at its immediate listed neighbours', () => {
    renderCaseStudyAt(`/work/${listed[1].id}`);

    expect(prevLink()).toHaveAttribute('href', `/work/${listed[0].id}`);
    expect(nextLink()).toHaveAttribute('href', `/work/${listed[2].id}`);
  });

  it.each(caseStudies.filter((study) => study.listed === false).map((study) => study.id))(
    'never links to the unlisted %s page from another page, and points its own neighbours at listed pages',
    (slug) => {
      for (const study of listed) {
        const { unmount } = renderCaseStudyAt(`/work/${study.id}`);
        expect(document.querySelectorAll(`a[href="/work/${slug}"]`)).toHaveLength(0);
        unmount();
      }

      renderCaseStudyAt(`/work/${slug}`);
      expect(prevLink()).toHaveAttribute('href', `/work/${listed[listed.length - 1].id}`);
      expect(nextLink()).toHaveAttribute('href', `/work/${listed[0].id}`);
    },
  );

  it.each(caseStudies.map((study) => study.id))('shows the deployment summary only on a page that carries one, all six rows on a deployment (%s)', (slug) => {
    const study = caseStudies.find((candidate) => candidate.id === slug);
    renderCaseStudyAt(`/work/${slug}`);

    const summary = screen.queryByRole('region', { name: 'Deployment summary' });
    if (!study.deploymentSummary) {
      expect(summary).toBeNull();
      return;
    }
    const keys = study.home === 'deployment' ? ['customer', 'problem', 'integration', 'testing', 'result', 'decision'] : ['problem', 'decision', 'result'];
    for (const key of keys) {
      expect(within(summary).getByText(study.deploymentSummary[key])).toBeInTheDocument();
    }
  });

  it('mails the contact band to personal.email', () => {
    renderCaseStudyAt(`/work/${caseStudies[0].id}`);

    const emailLink = screen.getByRole('link', { name: new RegExp(personal.email) });
    expect(emailLink).toHaveAttribute('href', `mailto:${personal.email}`);
  });

  it('renders the not-found page for an unknown slug', () => {
    renderCaseStudyAt('/work/no-such-study');

    expect(screen.getByRole('heading', { level: 1, name: /not found/i })).toBeInTheDocument();
  });

  describe('section subtitle (R9)', () => {
    it('renders a section subtitle under its heading only when the data carries one', async () => {
      const stubData = structuredClone(portfolioData);
      const stubStudy = stubData.caseStudies.find((study) => study.id === 'clearledger');
      const measured = stubStudy.sections.find((section) => section.id === 'testing');
      const why = stubStudy.sections.find((section) => section.id === 'customer');
      measured.subtitle = 'Stub subtitle';

      vi.resetModules();
      vi.doMock('../data/portfolioData', () => ({ portfolioData: stubData }));
      const { default: StubCaseStudyPage } = await import('./CaseStudyPage');

      render(
        <MemoryRouter initialEntries={['/work/clearledger']}>
          <Routes>
            <Route path="/work/:slug" element={<StubCaseStudyPage />} />
          </Routes>
        </MemoryRouter>,
      );

      expect(screen.getAllByText('Stub subtitle')).toHaveLength(1);
      const measuredHeading = within(document.getElementById('testing')).getByRole('heading', { level: 2 });
      expect(measuredHeading.nextElementSibling).toHaveTextContent('Stub subtitle');
      const whyHeading = within(document.getElementById('customer')).getByRole('heading', { level: 2 });
      expect(whyHeading.nextElementSibling).toHaveTextContent(why.blocks[0].text);
    });
  });

  describe('repository links (G26)', () => {
    // Moved to the ClearLedger page on 2026-11-24, when the Flywheel page became part of the study.
    it('opens every GitHub link in a new tab, with readable names and the right destinations', () => {
      renderCaseStudyAt('/work/clearledger');
      const clearledger = caseStudies.find((study) => study.id === 'clearledger');

      const repoLinks = screen
        .getAllByRole('link')
        .filter((link) => link.getAttribute('href')?.startsWith('https://github.com/muhibm1/'));
      expect(repoLinks.length).toBeGreaterThanOrEqual(1);

      for (const link of repoLinks) {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(link.textContent).not.toMatch(/^https?:\/\//);
      }

      expect(repoLinks.find((link) => link.getAttribute('href') === clearledger.codeLink.href)).toBeDefined();
      expect(clearledger.codeLink.href).toBe(personal.repositories.clearledger);
    });

    it('throws a readable error when a paragraph link.text occurs more than once', async () => {
      const brokenData = structuredClone(portfolioData);
      const brokenStudy = brokenData.caseStudies.find((study) => study.id === 'clearledger');
      const block = brokenStudy.sections[0].blocks.find((candidate) => candidate.type === 'paragraph');
      block.text = `${block.text} Odoo again.`;
      block.link = { text: 'Odoo', href: 'https://github.com/odoo/odoo' };

      vi.resetModules();
      vi.doMock('../data/portfolioData', () => ({ portfolioData: brokenData }));
      const { default: BrokenCaseStudyPage } = await import('./CaseStudyPage');

      expect(() =>
        render(
          <MemoryRouter initialEntries={['/work/clearledger']}>
            <Routes>
              <Route path="/work/:slug" element={<BrokenCaseStudyPage />} />
            </Routes>
          </MemoryRouter>,
        ),
      ).toThrow(/exactly once|once/i);
    });
  });
});

function renderCaseStudyAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/work/:slug" element={<CaseStudyPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function prevLink() {
  return screen.getByRole('link', { name: /^previous/i });
}

function nextLink() {
  return screen.getByRole('link', { name: /next case study/i });
}
