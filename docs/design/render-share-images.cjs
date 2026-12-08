// Not part of the build. Run by hand after a copy change, from any folder where playwright resolves:
//   node docs/design/render-share-images.cjs .
// Renders one 1200 x 630 share image per case study (royal blue, Inter, icon + name), reusing the
// icons from the 2026-12-04 LinkedIn project thumbnails and adding the three newer projects.
// Also renders the site-wide default share image, public/og.png. Fonts come from the local
// @fontsource files under node_modules, so the render contacts no outside host.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const repo = process.argv[2];
const fontDir = path.join(repo, 'node_modules/@fontsource/inter/files');
const font = (w) => `data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, `inter-latin-${w}-normal.woff2`)).toString('base64')}`;

const W = '#ffffff';
const S = '#a9bcff';
const B = '#2348d8';
const sw = 14;

const oldIcons = {
  // Incident, approval gate held by a person, one action applied.
  agentops: `
    <circle cx="62" cy="200" r="42" fill="none" stroke="${S}" stroke-width="${sw}"/>
    <path d="M62 178 v26 M62 220 v2" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M104 200 H150" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <rect x="150" y="130" width="100" height="140" rx="22" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <circle cx="200" cy="182" r="20" fill="${W}"/>
    <path d="M168 252 a32 30 0 0 1 64 0 Z" fill="${W}"/>
    <path d="M250 200 H296" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <circle cx="338" cy="200" r="42" fill="${W}"/>
    <path d="M318 201 l14 14 l26 -28" fill="none" stroke="#2348d8" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`,
  // A ledger of figures, one traced to its source and flagged.
  clearledger: `
    <rect x="70" y="70" width="210" height="260" rx="24" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <path d="M112 130 H238 M112 180 H200 M112 280 H220" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M112 230 H238" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M280 230 H312" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M318 170 V290" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M318 172 H360 l-14 22 l14 22 H318" fill="${W}" stroke="${W}" stroke-width="${sw}" stroke-linejoin="round"/>`,
  // A support case held at a gate until a person approves it.
  casepilot: `
    <rect x="40" y="120" width="140" height="160" rx="20" fill="none" stroke="${S}" stroke-width="${sw}"/>
    <path d="M72 170 H148 M72 205 H148 M72 240 H120" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M180 200 H222" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <rect x="222" y="168" width="64" height="64" rx="14" fill="${W}"/>
    <path d="M238 168 v-16 a16 16 0 0 1 32 0 v16" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <path d="M286 200 H312" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <circle cx="346" cy="172" r="20" fill="${W}"/>
    <path d="M312 236 a34 32 0 0 1 68 0 Z" fill="${W}"/>`,
  // A run that breaks, resumes, and applies its one action exactly once.
  'agent-harbor': `
    <path d="M30 200 H110" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M124 178 l22 44 M146 178 l-22 44" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M300 116 A86 86 0 1 1 218 140" fill="none" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M196 124 l26 12 l-6 28" fill="none" stroke="${W}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="270" cy="200" r="48" fill="${W}"/>
    <text x="270" y="221" text-anchor="middle" font-family="Inter" font-weight="800" font-size="60" fill="#2348d8">1</text>`,
};


const icons = {
  ...oldIcons,
  // An agent's request passes a gate that checks it before it reaches the company system.
  'agent-access-gateway': `
    <rect x="30" y="150" width="100" height="100" rx="22" fill="none" stroke="${S}" stroke-width="${sw}"/>
    <circle cx="80" cy="200" r="14" fill="${S}"/>
    <path d="M130 200 H168" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M200 116 L258 138 V196 C258 238 232 266 200 282 C168 266 142 238 142 196 V138 Z" fill="${W}"/>
    <path d="M176 198 l16 16 l30 -32" fill="none" stroke="${B}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M262 200 H296" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <ellipse cx="340" cy="150" rx="40" ry="16" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <path d="M300 150 V250 a40 16 0 0 0 80 0 V150" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <path d="M300 200 a40 16 0 0 0 80 0" fill="none" stroke="${W}" stroke-width="${sw}"/>`,
  // A phone call where the card number is read back masked.
  'phone-support-agent': `
    <rect x="40" y="100" width="120" height="200" rx="26" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <path d="M86 128 H114" stroke="${W}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M188 168 a40 40 0 0 1 0 64 M212 146 a70 70 0 0 1 0 108" fill="none" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <rect x="250" y="150" width="130" height="100" rx="20" fill="${W}"/>
    <circle cx="282" cy="200" r="11" fill="${B}"/>
    <circle cx="315" cy="200" r="11" fill="${B}"/>
    <circle cx="348" cy="200" r="11" fill="${B}"/>`,
  // A search that returns only the documents a person is allowed to see.
  'permission-aware-search': `
    <rect x="40" y="90" width="150" height="190" rx="20" fill="none" stroke="${S}" stroke-width="${sw}"/>
    <path d="M72 140 H158 M72 180 H140 M72 220 H150" stroke="${S}" stroke-width="${sw}" stroke-linecap="round"/>
    <circle cx="250" cy="196" r="62" fill="none" stroke="${W}" stroke-width="${sw}"/>
    <path d="M294 240 L346 292" stroke="${W}" stroke-width="${sw + 6}" stroke-linecap="round"/>
    <rect x="224" y="196" width="52" height="40" rx="9" fill="${W}"/>
    <path d="M236 196 v-12 a14 14 0 0 1 28 0 v12" fill="none" stroke="${W}" stroke-width="10"/>`,
};

const projects = [
  { id: 'agentops', icon: 'agentops', name: 'AgentOps' },
  { id: 'agent-access-gateway', icon: 'agent-access-gateway', name: 'Agent Access Gateway', small: true },
  { id: 'casepilot', icon: 'casepilot', name: 'CasePilot' },
  { id: 'phone-support-agent', icon: 'phone-support-agent', name: 'Phone Support Agent', small: true },
  { id: 'permission-aware-search', icon: 'permission-aware-search', name: 'Permission Aware Search', small: true },
  { id: 'clearledger', icon: 'clearledger', name: 'ClearLedger' },
  { id: 'building-around-a-model', icon: 'agent-harbor', name: 'Agent Harbor' },
];

const bg = 'background:radial-gradient(120% 90% at 30% 15%, #2f57ea 0%, #2348d8 45%, #1a36a8 100%);';

function projectPage(p) {
  const type = p.small ? 70 : 92;
  return `<!doctype html><html><head><style>
  @font-face{font-family:Inter;font-weight:500;src:url(${font(500)})}
  @font-face{font-family:Inter;font-weight:800;src:url(${font(800)})}
  html,body{margin:0}
  .c{width:1200px;height:630px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;
    gap:56px;padding:0 70px;font-family:Inter;color:#fff;position:relative;${bg}}
  .n{font-weight:800;font-size:${type}px;letter-spacing:-0.035em;line-height:1.04;max-width:600px;${p.small ? "" : "white-space:nowrap;"}}
  .by{position:absolute;left:70px;bottom:44px;font-weight:500;font-size:24px;color:#c9d5ff;letter-spacing:-0.01em}
  </style></head><body><div class="c">
  <svg width="440" height="308" viewBox="0 60 400 280">${icons[p.icon]}</svg>
  <div class="n">${p.name}</div>
  <div class="by">Muhammad Muhibullah · Case study</div></div></body></html>`;
}

function defaultPage() {
  return `<!doctype html><html><head><style>
  @font-face{font-family:Inter;font-weight:500;src:url(${font(500)})}
  @font-face{font-family:Inter;font-weight:800;src:url(${font(800)})}
  html,body{margin:0}
  .c{width:1200px;height:630px;box-sizing:border-box;padding:0 96px;display:flex;flex-direction:column;
    justify-content:center;font-family:Inter;color:#fff;${bg}}
  .n{font-weight:800;font-size:84px;letter-spacing:-0.04em;line-height:1;white-space:nowrap}
  .t{margin-top:28px;font-weight:500;font-size:38px;color:#dbe3ff;letter-spacing:-0.015em}
  .u{margin-top:64px;font-weight:500;font-size:24px;color:#a9bcff}
  </style></head><body><div class="c">
  <div class="n">Muhammad Muhibullah</div>
  <div class="t">Data Engineer | AI Solutions Deployment</div>
  <div class="u">muhibm1.github.io/Portfolio</div></div></body></html>`;
}

(async () => {
  const out = path.join(repo, 'public', 'og');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const p of projects) {
    await pg.setContent(projectPage(p));
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(out, `${p.id}.png`) });
  }
  await pg.setContent(defaultPage());
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(repo, 'public', 'og.png') });
  await browser.close();
})();
