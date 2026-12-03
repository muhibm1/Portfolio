import { Link } from 'react-router';
import CaseStudyStat from './CaseStudyStat';

/**
 * The /work list: one wide row per entry, each a single link. An entry is
 * `{ key, to, name, tags, summary, stat }`.
 */
export default function CaseStudyRows({ rows }) {
  return (
    <ul className="st-wrap st-rows">
      {rows.map((row) => (
        <li key={row.key}>
          <Link to={row.to} className="st-row">
            <div>
              <h3>{row.name}</h3>
              <span className="st-tags">{row.tags}</span>
            </div>
            <p>{row.summary}</p>
            <CaseStudyStat stat={row.stat} />
            <span className="st-go" aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
