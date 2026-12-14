import { useState } from 'react';
import { portfolioData } from '../data/portfolioData';

/**
 * The /experience page: the roles as a list, with the chosen role's highlights in a panel beside
 * it, then the degrees. On a phone the panel opens under its role instead. The first role is
 * chosen to start, so the page reads fully before script runs.
 */
export default function ExperiencePage() {
  const { personal, home } = portfolioData;
  const { experience, education } = home;
  const [chosen, setChosen] = useState(0);

  return (
    <main className="st-page st-exp">
      <div className="st-exp-list">
        <h1>{experience.heading}</h1>
        <p className="st-exp-where">{experience.where ?? `Based in ${personal.location}.`}</p>
        <ul className="st-roles">
          {experience.roles.map((role, index) => (
            <li key={`${role.company}-${role.title}`}>
              <button
                type="button"
                className="st-role"
                aria-expanded={chosen === index}
                aria-controls={`role-${index}`}
                onClick={() => setChosen(index)}
              >
                <b>{role.company}</b>
                <span>{role.title}</span>
                <span className="st-mono">{role.period}</span>
              </button>
              {chosen === index && <RolePanel role={role} id={`role-${index}`} className="st-role-panel-inline" />}
            </li>
          ))}
        </ul>
        <div className="st-tile st-edu">
          {education.items.map((item) => (
            <div key={item.degree}>
              <span>{item.degree}</span>
              <span className="st-mono">{item.date}</span>
            </div>
          ))}
        </div>
      </div>
      <RolePanel role={experience.roles[chosen]} className="st-role-panel-side" />
    </main>
  );
}

// One role's highlights. Rendered twice per page, beside the list on a wide screen and under the
// role on a phone; the stylesheet shows one of the two.
function RolePanel({ role, id, className }) {
  return (
    <section id={id} className={`st-tile st-role-panel ${className}`} aria-label={`${role.title}, ${role.company}`}>
      <p className="st-mono">{role.period}</p>
      <h2>{role.company}</h2>
      <p className="st-role-title">{role.subheading ?? role.title}</p>
      <ul>
        {role.highlights.map((highlight) => (
          <li key={highlight.text}>
            {highlight.label && <b>{highlight.label}</b>}
            <span>{highlight.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
