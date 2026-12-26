// Tests src/routePaths.js (R116, R118, R127): the one list of concrete paths the site serves,
// and the slug rule that keeps a case-study id from becoming an unsafe page directory. GC3 also
// reads src/App.jsx as text, so the route table this list assumes stays in sync with the router.
//
// Rendering each path and asserting its heading (the old GC2) moved to src/routes.test.jsx
// (owned by the prerender task, wave 4): the home, work index and case-study pages this module
// lists still read the old data shape until waves 2 and 3 land, per the plan's Approach.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { portfolioData } from './data/portfolioData';
import { REDIRECTS, staticRoutePaths } from './routePaths';

const appSourcePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'App.jsx');

const BAD_IDS = ['../x', 'a/b', 'A-B', 'a b', ''];

describe('staticRoutePaths', () => {
  it('returns / then /work then /work/<id> for each of the eight case studies in data order, then /experience, /about and /privacy (owner brief 2026-11-24; Esper, Orion and Atelier dropped and the two tab pages added 2026-12-14)', () => {
    expect(staticRoutePaths(portfolioData.caseStudies)).toEqual([
      '/',
      '/work',
      '/work/casepilot',
      '/work/agent-access-gateway',
      '/work/phone-support-agent',
      '/work/permission-aware-search',
      '/work/clearledger',
      '/work/building-around-a-model',
      '/work/agentops',
      '/work/apple-decision-support-agent',
      '/experience',
      '/about',
      '/privacy',
    ]);
  });

  it('redirects the old decision-support, WorkHorse and agent harness addresses to pages the site serves (owner brief 2026-10-21; both removed 2026-10-25)', () => {
    expect(REDIRECTS).toEqual([
      { from: '/work/apple-llm-triage', to: '/work/apple-decision-support-agent' },
      { from: '/work/workhorse', to: '/work' },
      { from: '/work/tannhauser-gate', to: '/work' },
      { from: '/work/neural-newsletters-llm', to: '/work' },
      { from: '/work/flywheel', to: '/work/building-around-a-model' },
      { from: '/work/fathom', to: '/work/building-around-a-model' },
      { from: '/work/erp-data-platform', to: '/work/clearledger' },
      { from: '/work/analyst-agent', to: '/work/clearledger' },
      { from: '/work/collections-agent', to: '/work/clearledger' },
      { from: '/work/apple-integration', to: '/work/apple-decision-support-agent' },
      { from: '/work/apple-data-health', to: '/work/apple-decision-support-agent' },
    ]);
    const served = staticRoutePaths(portfolioData.caseStudies);
    for (const { from, to } of REDIRECTS) {
      expect(served).toContain(to);
      expect(served).not.toContain(from);
    }
  });

  it('covers exactly the route patterns App.jsx defines, index, work, work/:slug, experience, about, privacy and * (GC3)', () => {
    const appSource = fs.readFileSync(appSourcePath, 'utf8');
    const routeTags = appSource.match(/<Route\b[^>]*\/?>/g) ?? [];

    const indexRoutes = routeTags.filter((tag) => /\bindex\b/.test(tag));
    const pathValues = routeTags
      .map((tag) => tag.match(/path="([^"]*)"/))
      .filter(Boolean)
      .map((match) => match[1]);

    expect(indexRoutes).toHaveLength(1);
    expect(new Set(pathValues)).toEqual(new Set(['work', 'work/:slug', 'experience', 'about', 'privacy', '*']));
  });

  it('returns /, /work, /experience, /about and /privacy for an empty case-study list (EG3)', () => {
    expect(staticRoutePaths([])).toEqual(['/', '/work', '/experience', '/about', '/privacy']);
  });

  it.each(BAD_IDS)('throws naming the id for the URL-unsafe id %j (FL1, R118)', (badId) => {
    expect(() => staticRoutePaths([{ id: badId }])).toThrowError(
      new RegExp(`${escapeForRegExp(JSON.stringify(badId))}.*URL-safe slug`),
    );
  });
});

function escapeForRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
