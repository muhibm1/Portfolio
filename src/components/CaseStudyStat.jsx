/**
 * The one figure on a case-study card or row: `{ value, rest?, label }` renders as a large
 * value, a smaller remainder such as "of 300", and the line saying what was counted.
 */
export default function CaseStudyStat({ stat }) {
  return (
    <div className="st-stat">
      <b>
        {stat.value}
        {stat.rest && <small> {stat.rest}</small>}
      </b>
      <span>{stat.label}</span>
    </div>
  );
}
