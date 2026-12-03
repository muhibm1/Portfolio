import { Link } from 'react-router';
import CaseStudyStat from './CaseStudyStat';

/**
 * The home page's case-study cards, one per study in `caseStudies`, each a single link to its
 * page: tags, name, two lines, one figure. Copy comes from each study's `row`.
 */
export default function CaseStudyCards({ caseStudies, linkText }) {
  return (
    <ul className="st-cards">
      {caseStudies.map((study) => (
        <li key={study.id}>
          <Link to={`/work/${study.id}`} className="st-card">
            <span className="st-tags">{study.row.tags}</span>
            <h3>{study.row.name}</h3>
            <p>{study.row.summary}</p>
            <CaseStudyStat stat={study.row.stat} />
            <span className="st-more">
              {linkText}{' '}
              <span className="st-arrow" aria-hidden="true">
                →
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
