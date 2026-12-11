import { Link, useParams } from 'react-router';
import { portfolioData } from '../data/portfolioData';
import NotFoundPage from '../pages/NotFoundPage';
import CaseStudyFlowDiagram, { CaseStudyHubDiagram } from './CaseStudyFlowDiagram';
import CaseStudyBarChart from './CaseStudyBarChart';
import CaseStudyArchitecture from './CaseStudyArchitecture';
import CaseStudySystemDiagram from './CaseStudySystemDiagram';
import CaseStudyTable from './CaseStudyTable';
import CaseStudyComparisonChart from './CaseStudyComparisonChart';
import WalkthroughBlock from './WalkthroughBlock';
import AgentOpsReplay from './AgentOpsReplay';
import NarrationPlayer from './NarrationPlayer';
import SystemTour from './SystemTour';
import ContactFooter from './ContactFooter';
import DeploymentSummary from './DeploymentSummary';
import LiveCallDemo from './LiveCallDemo';

// Literal Tailwind class names, one per supported column count, so Tailwind's scanner sees them
// at build time. A `style={{ gridTemplateColumns }}` here would override the mobile `grid-cols-*`
// classes below at every breakpoint, not just the desktop one.
const DESKTOP_COLUMNS_CLASS = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
};

// The page width of a case study, matching the header band above it.
const pageClasses = 'st-wrap';

function githubSnapshotLabel(linkText) {
  return `${linkText} on GitHub, public repository`;
}

/**
 * The /work/:slug page: one case study rendered as a single scroll, or the not-found
 * page for any other slug. Every section body is a list of content blocks whose shape is fixed by
 * the data module; an unknown block type throws rather than rendering nothing.
 */
export default function CaseStudyPage() {
  const { slug } = useParams();
  const { caseStudies } = portfolioData;
  const position = caseStudies.findIndex((study) => study.id === slug);
  if (position === -1) return <NotFoundPage />;

  const caseStudy = caseStudies[position];
  const { previous, next } = neighboursOf(caseStudies, caseStudy);
  // A section flagged hidden stays in the data but is not shown.
  const shownSections = caseStudy.sections.filter((section) => !section.hidden);

  return (
    <>
      <main>
        <CaseStudyHeader caseStudy={caseStudy} />
        {caseStudy.banner && <RetiredBanner text={caseStudy.banner} link={caseStudy.bannerLink} />}

        {/* Page one: the summary a reader needs before deciding to go further. */}
        <div className={`${pageClasses} flex flex-col gap-6 pt-12 pb-14 tab:pt-16`}>
          {caseStudy.deploymentSummary && (
            <section
              aria-label="Deployment summary"
              className="rounded-[var(--r-lg)] border border-line bg-surface p-5 sm:p-7"
            >
              <DeploymentSummary summary={caseStudy.deploymentSummary} />
            </section>
          )}
          <AtAGlanceAndStats caseStudy={caseStudy} />
        </div>

        {/* Page two: the deep dive. */}
        <section aria-labelledby="deep-dive-heading" className="border-t border-line bg-surface">
          <div className={`${pageClasses} pt-12 tab:pt-16`}>
            <p className="st-eyebrow">The deep dive</p>
            <h2 id="deep-dive-heading" className="st-h2 mt-3.5">
              How it works, and how it was tested.
            </h2>
          </div>
          <div className={`${pageClasses} grid grid-cols-1 gap-8 pt-10 md:grid-cols-[220px_1fr] md:gap-12`}>
            <OnThisPageNav sections={shownSections} />
            <div className="flex min-w-0 flex-col gap-16 pb-16">
              {shownSections.map((section) => (
                <CaseStudySection key={section.id} section={section} />
              ))}

              <Callout callout={caseStudy.callout} />
              {caseStudy.disclaimer && <p className="text-sm text-muted">{caseStudy.disclaimer}</p>}
            </div>
          </div>
        </section>

        <CaseStudyNeighbours previous={previous} next={next} />
      </main>
      <ContactFooter heading={caseStudy.contactHeading} />
    </>
  );
}

// The listed case studies before and after this one, wrapping at both ends. A study with
// `listed: false` is never offered as a neighbour; its own page points at the last and first
// listed studies, so nothing links to an unlisted page.
function neighboursOf(caseStudies, caseStudy) {
  const listed = caseStudies.filter((study) => study.listed !== false);
  const count = listed.length;
  const position = listed.indexOf(caseStudy);
  if (position === -1) return { previous: listed[count - 1], next: listed[0] };
  return {
    previous: listed[(position - 1 + count) % count],
    next: listed[(position + 1) % count],
  };
}

// The notice above a retired study's header. `link.text` must occur once in `text`; it becomes a
// route link to `link.to`.
function RetiredBanner({ text, link }) {
  const parts = link ? text.split(link.text) : [text];
  if (link && parts.length !== 2) {
    throw new Error(`Banner link text "${link.text}" must occur exactly once in the banner.`);
  }
  return (
    <div role="note" className="border-b border-line bg-surface-2 py-4">
      <p className={`${pageClasses} text-base text-ink`}>
        {parts[0]}
        {link && (
          <>
            <Link to={link.to} className="text-ink underline decoration-[var(--underline)] underline-offset-4">
              {link.text}
            </Link>
            {parts[1]}
          </>
        )}
      </p>
    </div>
  );
}

// The blue band at the top: where the study sits, its title, the two-line version of it, and the
// link to its code where the code is public (or the line saying how to get it).
function CaseStudyHeader({ caseStudy }) {
  return (
    <header className="st-band st-band-study">
      <div className="st-wrap">
        <p className="st-band-eyebrow">{caseStudy.eyebrow}</p>
        <h1>{caseStudy.title}</h1>
        <p className="st-band-lead">{caseStudy.intro}</p>
        <div className="st-band-actions">
          {caseStudy.codeLink && (
            <a
              href={caseStudy.codeLink.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={githubSnapshotLabel(caseStudy.codeLink.label)}
              className="st-btn st-btn-light"
            >
              View the code on GitHub
            </a>
          )}
          {!caseStudy.codeLink && caseStudy.status && <span className="st-band-status">{caseStudy.status}</span>}
          <Link to="/work" className="st-band-back">
            <span aria-hidden="true">←</span> All case studies
          </Link>
        </div>
        {caseStudy.narration && <NarrationPlayer narration={caseStudy.narration} variant="band" />}
      </div>
    </header>
  );
}

function AtAGlanceAndStats({ caseStudy }) {
  const desktopColumnsClass = DESKTOP_COLUMNS_CLASS[caseStudy.atAGlance.length] ?? 'md:grid-cols-4';
  return (
    <section aria-label="At a glance" className="flex flex-col gap-4">
      <div className={`grid grid-cols-1 border-y border-line-mid sm:grid-cols-2 ${desktopColumnsClass}`}>
        {caseStudy.atAGlance.map((item, index) => (
          <div
            key={item.label}
            className={`flex flex-col gap-1.5 py-5 ${index > 0 ? 'border-t border-line-mid sm:border-l sm:border-t-0 sm:pl-5' : ''}`}
          >
            <span className="font-mono text-xs uppercase tracking-widest text-muted">{item.label}</span>
            <span className="text-base text-ink-2">{item.value}</span>
          </div>
        ))}
      </div>
      <StatsGrid items={caseStudy.stats} />
    </section>
  );
}

function OnThisPageNav({ sections }) {
  return (
    <nav aria-label="On this page" className="flex flex-col gap-3 pt-2">
      <span className="font-mono text-xs uppercase tracking-widest text-muted">On this page</span>
      {sections.map((section) => (
        <a key={section.id} href={`#${section.id}`} className="text-sm text-muted transition-colors hover:text-ink">
          {section.heading}
        </a>
      ))}
    </nav>
  );
}

// A section is `{ id, heading, eyebrow?, subtitle?, blocks }`; the subtitle is one line that
// sits between the heading and the first block. A section that holds a walkthrough, replay, architecture or system diagram runs the full
// width of the column, because its console needs the room the prose measure does not.
function CaseStudySection({ section }) {
  const hasWalkthrough = section.blocks.some((block) => ['walkthrough', 'replay', 'architecture', 'system', 'live-call'].includes(block.type));
  return (
    <div id={section.id} className={`flex flex-col gap-5 ${hasWalkthrough ? 'min-w-0' : 'max-w-3xl'}`}>
      {section.eyebrow && <p className="font-mono text-xs uppercase tracking-widest text-muted">{section.eyebrow}</p>}
      <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">{section.heading}</h2>
      {section.subtitle && <p className="text-base text-muted sm:text-lg">{section.subtitle}</p>}
      {section.blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

function Block({ block }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className="text-base leading-relaxed text-ink-2 sm:text-lg">
          {block.link ? <ParagraphWithLink text={block.text} link={block.link} /> : block.text}
        </p>
      );
    case 'bullets':
      return <BulletsBlock items={block.items} />;
    case 'flow':
      return <CaseStudyFlowDiagram columns={block.columns} steps={block.steps} />;
    case 'cards':
      return <CardsBlock items={block.items} />;
    case 'stats':
      return <StatsGrid items={block.items} />;
    case 'table':
      return <CaseStudyTable columns={block.columns} rows={block.rows} />;
    case 'link-diagram':
      return <CaseStudyHubDiagram left={block.left} edge={block.edge} hub={block.hub} right={block.right} />;
    case 'split':
      return <SplitBlock table={block.table} stats={block.stats} />;
    case 'architecture':
      return <CaseStudyArchitecture block={block} />;
    case 'system':
      return <CaseStudySystemDiagram block={block} />;
    case 'bars':
      return <CaseStudyBarChart charts={block.charts} caption={block.caption} />;
    case 'walkthrough':
      return <WalkthroughBlock block={block} />;
    case 'tour':
      return <SystemTour tour={block} system={findSystemBlock(block.system)} />;
    case 'narration':
      return <NarrationPlayer narration={block} variant="page" />;
    case 'replay':
      // The home page's AgentOps replay, with its skip link pointed at the next section here.
      return (
        <AgentOpsReplay
          replay={{ ...portfolioData.homeReplay, skip: { text: 'Skip to the next section', href: block.skipHref } }}
        />
      );
    case 'comparison':
      return <CaseStudyComparisonChart {...block} />;
    case 'references':
      return <ReferencesBlock items={block.items} />;
    case 'live-call':
      return <LiveCallDemo block={block} />;
    case 'note':
      return (
        <p className="border-l-2 border-line-mid pl-4 text-sm leading-relaxed text-muted sm:text-base">{block.text}</p>
      );
    default:
      throw new Error(`Unknown case-study block type "${block.type}".`);
  }
}

// Splits a paragraph's text around the single occurrence of `link.text` and wraps it in an
// external anchor. A repeated or missing occurrence would silently move
// or drop the link on a copy edit, so both throw a readable error at render instead.
function ParagraphWithLink({ text, link }) {
  const parts = text.split(link.text);
  if (parts.length !== 2) {
    throw new Error(
      `Paragraph link text "${link.text}" must occur exactly once in its paragraph, found ${parts.length - 1} time(s).`,
    );
  }

  const [before, after] = parts;
  return (
    <>
      {before}
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={githubSnapshotLabel(link.text)}
        className="text-ink underline decoration-[var(--underline)] underline-offset-4 hover:text-ink"
      >
        {link.text}
      </a>
      {after}
    </>
  );
}

// A numbered source list. Each item is `{ text, link: { text, href } }`; the link text must occur
// once in the item's text, as in a paragraph. These are outside sources, so the link label says
// where it goes rather than calling it a repository.
function ReferencesBlock({ items }) {
  return (
    <ol className="flex flex-col gap-2 pl-6 text-sm leading-relaxed text-ink-2 sm:text-base">
      {items.map((item, index) => {
        const parts = item.text.split(item.link.text);
        if (parts.length !== 2) {
          throw new Error(`Reference link text "${item.link.text}" must occur exactly once in its reference.`);
        }
        return (
          <li key={index} id={`ref-${index + 1}`} className="list-decimal">
            {parts[0]}
            <a
              href={item.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-[var(--underline)] underline-offset-4 hover:text-ink"
            >
              {item.link.text}
            </a>
            {parts[1]}
          </li>
        );
      })}
    </ol>
  );
}

function BulletsBlock({ items }) {
  return (
    <ul className="flex flex-col gap-2 pl-5 text-base leading-relaxed text-ink-2 sm:text-lg">
      {items.map((item, index) => (
        <li key={index} className="list-disc">
          {item}
        </li>
      ))}
    </ul>
  );
}

function CardsBlock({ items }) {
  // Four cards sit two by two, so none is left alone on a row of three.
  const columns = items.length % 3 !== 0 && items.length % 2 === 0 ? 'sm:grid-cols-2' : 'sm:grid-cols-3';
  return (
    <div className={`grid grid-cols-1 gap-3 ${columns}`}>
      {items.map((item, index) => {
        const isString = typeof item === 'string';
        const title = isString ? null : item.title;
        const note = isString ? item : item.note;
        const emphasis = !isString && item.emphasis;
        return (
          <div
            key={index}
            className={`rounded-[10px] border bg-surface p-4 ${emphasis ? 'border-ink' : 'border-line'}`}
          >
            {title && <p className="font-display text-sm font-semibold text-ink">{title}</p>}
            <p className="text-sm text-ink-2">{note}</p>
          </div>
        );
      })}
    </div>
  );
}

function StatsGrid({ items }) {
  const desktopColumnsClass = DESKTOP_COLUMNS_CLASS[Math.min(items.length, 4)] ?? 'md:grid-cols-4';
  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${desktopColumnsClass}`}>
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-2 rounded-[10px] border border-line bg-surface p-5">
          <span className="font-display text-3xl font-medium tracking-tight text-ink">{item.value}</span>
          <span className="text-sm text-muted">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

function SplitBlock({ table, stats }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
      <div className="md:col-span-7">
        <CaseStudyTable columns={table.columns} rows={table.rows} />
      </div>
      <div className="grid grid-cols-2 content-start gap-3 md:col-span-5">
        {stats.items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5 rounded-[10px] border border-line bg-surface p-4">
            <span className="font-display text-2xl font-medium tracking-tight text-ink">{item.value}</span>
            <span className="text-xs text-muted">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Callout({ callout }) {
  return (
    <div className="flex flex-col gap-3 rounded-[10px] border border-dark bg-dark p-9">
      <p className="font-mono text-xs uppercase tracking-widest text-dark-muted">{callout.eyebrow}</p>
      <p className="text-lg leading-relaxed text-dark-ink sm:text-xl">{callout.text}</p>
      {callout.note && <p className="text-sm text-dark-muted">{callout.note}</p>}
    </div>
  );
}

function CaseStudyNeighbours({ previous, next }) {
  return (
    <nav aria-label="Case studies" className="border-t border-line bg-surface">
      <div className={`${pageClasses} flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between`}>
        <Link to={`/work/${previous.id}`} rel="prev" className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Previous</span>
          <span className="font-display text-base font-semibold text-ink">{previous.title}</span>
        </Link>
        <Link to={`/work/${next.id}`} rel="next" className="flex flex-col gap-1 sm:items-end sm:text-right">
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Next case study</span>
          <span className="font-display text-base font-semibold text-ink">{next.title}</span>
        </Link>
      </div>
    </nav>
  );
}

// The `system` block a walkthrough draws on, found by its id across every case study.
function findSystemBlock(id) {
  for (const study of portfolioData.caseStudies) {
    for (const section of study.sections) {
      const found = section.blocks.find((block) => block.type === 'system' && block.id === id);
      if (found) return found;
    }
  }
  throw new Error(`No system block "${id}" for the walkthrough.`);
}
