import { Link } from 'react-router';
import CaseStudyStat from '../components/CaseStudyStat';
import { portfolioData } from '../data/portfolioData';

/**
 * The /work page: every listed case study as a tile in a grid. The three studies the home page
 * used to lead with come first, marked with the green dot, then the rest in data order, with the
 * baseline study last. A study with `listed: false` keeps its page but gets no tile. An entry of
 * `extraRows` has no page of its own and is placed after the study its `after` names.
 */
export default function WorkIndexPage() {
  const { caseStudies, home } = portfolioData;
  const intro = home.caseStudiesIntro;

  return (
    <main className="st-page">
      <h1 className="st-sr">Case studies</h1>
      <ul className="st-work">
        {workRows(caseStudies, intro).map((row, index) => (
          <li key={row.key}>
            <Link to={row.to} className={`st-tile st-work-card${index === 0 ? ' st-tile-light' : ''}`}>
              <span className="st-mono">
                {row.featured && <i className="st-dot" aria-hidden="true" />}
                {row.tags}
              </span>
              <h2>{row.name}</h2>
              <p>{row.summary}</p>
              <CaseStudyStat stat={row.stat} />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

function workRows(caseStudies, intro) {
  const listed = caseStudies.filter((study) => study.listed !== false);
  const lead = intro.featured.map((id) => listed.find((study) => study.id === id));
  const rest = listed.filter((study) => !intro.featured.includes(study.id));
  // The fair baseline study (home: "study") is the last tile (owner, 2026-12-09).
  const ordered = [...lead, ...rest.filter((study) => study.home !== 'study'), ...rest.filter((study) => study.home === 'study')];

  const rows = [];
  for (const study of ordered) {
    rows.push({ key: study.id, to: `/work/${study.id}`, featured: intro.featured.includes(study.id), ...study.row });
    for (const extra of intro.extraRows.filter((row) => row.after === study.id)) {
      rows.push({ key: extra.name, to: extra.to, name: extra.name, tags: extra.tags, summary: extra.summary, stat: extra.stat });
    }
  }
  return rows;
}
