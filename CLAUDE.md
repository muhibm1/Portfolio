# Muhammad Muhibullah portfolio: working in this repository

A static Vite and React single-page site that presents the owner's experience and case studies to
recruiters. No backend for the pages, no auth. Anonymous visit counts go to the owner's own database
(`analytics/README.md`).

## Commands

- Install: `npm ci`
- Typecheck: none (no TypeScript)
- Lint: `npm run lint` (oxlint) — needs Node 22.12.0 or newer, pinned by `.nvmrc` and the
  `engines` field; `npm ci` refuses an older Node before lint ever runs
- Test: `npm test` (Vitest and React Testing Library)
- Build: `npm run build` (Vite, writes `dist/`)
- Dev: `npm run dev`
- Audit: `npm audit --audit-level=high`

## Architecture in five lines

1. `scripts/prerender.mjs` renders every route in `src/routePaths.js` at build time through
   `src/entry-server.jsx`, writing each page's own markup and, from `src/pageMeta.js`, its title,
   description, canonical link and Open Graph and Twitter tags into the served HTML; `src/main.jsx`
   then hydrates that markup in the browser instead of rendering from empty.
2. `src/App.jsx` is the route table: home, `/work`, each `/work/:slug` case study, `/experience`
   and `/about` render inside `SiteLayout`, which supplies the opening on the home page, the name
   at the top and the tab bar at the bottom on every route.
3. Every page and section is one default-exported component in `src/pages/` or
   `src/components/`, one file each.
4. All copy, metrics and case studies come from `src/data/portfolioData.js`.
   Nothing is fetched at runtime.
5. The only outbound calls are the self-hosted Hanken Grotesk and Geist Mono typefaces (served from
   this site, not Google), a LinkedIn link, `mailto:` links, and the live call on the phone
   support agent study, which connects to ElevenLabs (`api.elevenlabs.io`) only after a visitor
   presses Call, and the anonymous visit counts (`src/visitCounter.js`). Full detail in `docs/sdlc/codebase-map.md`.

## Conventions

- Branches: `wh/<change-id>`; commits: conventional
- Content changes go in `src/data/portfolioData.js`, never inline in a component
- Styling is Tailwind utility classes in JSX; shared tokens and keyframes in `src/index.css`.
  The frame, the pages and the case-study page use the `st-` classes in `src/site.css`; colours
  come from the variables in `src/look.css` (one dark look for every visitor, 2026-12-14)
- Tests, when they exist, live next to the component as `*.test.jsx`; never edit a test to make
  it pass
- The only analytics is the owner's own anonymous visit counter (his decision, 2026-12-26); its limits
  are in `analytics/README.md`. No cookies, third-party trackers, session recording, tracking pixels,
  embedded widgets or hosted forms.
- No new dependency without naming it, its licence and its exact version in the plan
- Banned site copy is enforced by `scripts/forbidden-copy.mjs` (`FORBIDDEN_TERMS`), extended
  there with a test in `src/checkForbiddenCopy.test.js`; `npm test` and the deploy fail on a hit.
  A term that must be banned on one built page only goes in `PAGE_SCOPED_TERMS` with an
  `onlyPaths` pattern instead; it fires only when a scanned path matches, which in practice means
  the `dist` scan in CI

## Protected

Never edit: `**/*.pem`, `**/*.key`, `.env*`.

Ask first: `.github/workflows/**`, `index.html`, `vite.config.js`, `package.json`,
`package-lock.json`, `.npmrc`, `.nvmrc`, `scripts/check-npmrc.mjs`, `scripts/route-pages.mjs`,
`scripts/check-route-pages.mjs`, `scripts/prerender.mjs`, `scripts/forbidden-copy.mjs`,
`scripts/check-forbidden-copy.mjs`, `src/pageMeta.js`, `src/entry-server.jsx`,
`scripts/check-test-floor.mjs`.

Do not rewrite the factual claims in `src/data/portfolioData.js`. The employer names, dates and
metrics are the owner's own record and only he can change them.

Pushing to `main` publishes the public site through GitHub Actions, so a merge is a release. The
owner performs production pushes himself.

## Mistakes to avoid

Appended by retro after each change. Newest first.

- The agent harness refuses to create or edit `.npmrc` at all, a built-in filename block
  separate from the profile's ask-first gate. The repository owner must create or edit it by
  hand.
- `npm run lint` exits 1 with `Cannot find native binding` when the running Node is below
  oxlint's required range, `^20.19.0 || >=22.12.0` (the real cause; it is not an npm
  optional-dependency bug). Fix with `nvm use` to match `.nvmrc`, or read the `npm ci` error,
  which names the required range and the version actually running.
- `package.json` lists `@rolldown/binding-win32-x64-msvc`, a Windows-only binary nothing uses.
  Remove it before the first CI run or `npm ci` on a Linux runner is expected to fail.
- `vite.config.js` has no `base`. A GitHub Pages project site needs `base: "/Portfolio/"` or
  every asset 404s.
- `generate_viewer.cjs` at the repo root is dead and points outside the repository. Delete it,
  do not maintain it.

## Workflow

This repo uses WorkHorse. Start any change with `/workhorse:run "<problem> -> <outcome>"`.
Artifacts live in `docs/sdlc/<change-id>/`. Approvals are recorded with `/workhorse:approve`.
Read `.workhorse/profile.yml`, `docs/sdlc/codebase-map.md` and `docs/sdlc/constraints.md` before
your first change.
