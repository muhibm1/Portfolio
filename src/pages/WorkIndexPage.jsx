import CaseStudyRows from '../components/CaseStudyRows';
import ContactFooter from '../components/ContactFooter';
import { portfolioData } from '../data/portfolioData';
import { pageMetaFor } from '../pageMeta';

// The page's <title> is "Case studies | <name>" (pageMeta.js); the heading takes only the
// page-specific part, matching the visible page identity rather than the site name.
const PAGE_HEADING = pageMetaFor('/work').title.split(' | ')[0];

/**
 * The /work page: every listed case study as one wide row. The three studies the home page
 * leads with come first, in the same order, then the rest in data order, with the baseline study last. A study with
 * `listed: false` keeps its page but gets no row. An entry of `extraRows` has no page of its
 * own and is placed after the study its `after` names.
 */
export default function WorkIndexPage() {
  const { caseStudies, home } = portfolioData;
  const intro = home.caseStudiesIntro;

  return (
    <>
      <main>
        <div className="st-band">
          <div className="st-wrap">
            <h1>{PAGE_HEADING}</h1>
            <p className="st-band-lead">{intro.lead}</p>
          </div>
        </div>
        <CaseStudyRows rows={workRows(caseStudies, intro)} />
      </main>
      <ContactFooter />
    </>
  );
}

function workRows(caseStudies, intro) {
  const listed = caseStudies.filter((study) => study.listed !== false);
  const lead = intro.featured.map((id) => listed.find((study) => study.id === id));
  const rest = listed.filter((study) => !intro.featured.includes(study.id));
  // The fair baseline study (home: "study") is the last row (owner, 2026-12-09).
  const ordered = [...lead, ...rest.filter((study) => study.home !== 'study'), ...rest.filter((study) => study.home === 'study')];

  const rows = [];
  for (const study of ordered) {
    rows.push({ key: study.id, to: `/work/${study.id}`, ...study.row });
    for (const extra of intro.extraRows.filter((row) => row.after === study.id)) {
      rows.push({ key: extra.name, to: extra.to, name: extra.name, tags: extra.tags, summary: extra.summary, stat: extra.stat });
    }
  }
  return rows;
}
