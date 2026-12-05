/**
 * Experience: the roles with their highlights, then the degrees, one per line. The first role is
 * open; the others are closed `<details>` the visitor opens, so the text is still in the page
 * when script has not run and a keyboard can open each one. A highlight is `{ label?, text }`.
 */
export default function ExperienceSection({ experience, education }) {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="st-section">
      <div className="st-wrap st-exp">
        <div className="st-col">
          <p className="st-eyebrow">{experience.eyebrow}</p>
          <h2 id="experience-heading" className="st-h2">
            {experience.heading}
          </h2>
          <p>{experience.lead}</p>
        </div>

        <div className="st-roles">
          {experience.roles.map((role, index) => (
            <details key={`${role.company}-${role.title}`} open={index === 0}>
              <summary>
                <h3>
                  {role.title} · {role.company}
                </h3>
                <span>{role.period}</span>
              </summary>
              {role.subheading && <p className="st-role-sub">{role.subheading}</p>}
              <ul>
                {role.highlights.map((highlight) => (
                  <li key={highlight.text}>
                    {highlight.label && <b>{highlight.label}: </b>}
                    {highlight.text}
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <p className="st-edu">
            {education.items.map((item) => (
              <span key={item.degree}>{`${item.degree} · ${item.date}`}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
