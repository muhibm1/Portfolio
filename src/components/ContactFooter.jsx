import { portfolioData } from '../data/portfolioData';

/**
 * The contact footer at the foot of every page: the heading on the left, level with the middle
 * of the list on the right (email, LinkedIn, GitHub, location). `id="contact"` is the target of
 * the header's Contact link. A case-study page passes its own `heading`.
 */
export default function ContactFooter({ heading }) {
  const { personal, home } = portfolioData;
  const { contact } = home;

  return (
    <footer id="contact" aria-labelledby="contact-heading" className="st-foot">
      <div className="st-wrap st-foot-grid">
        <h2 id="contact-heading" className="st-h2">
          {heading ?? contact.heading}
        </h2>
        <dl className="st-contact">
          <div>
            <dt>{contact.rows.email}</dt>
            <dd>
              <a href={`mailto:${personal.email}`}>{personal.email}</a>
            </dd>
          </div>
          <div>
            <dt>{contact.rows.linkedin}</dt>
            <dd>
              <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">
                {displayUrl(personal.linkedin)}
              </a>
            </dd>
          </div>
          <div>
            <dt>{contact.rows.github}</dt>
            <dd>
              <a href={personal.github} target="_blank" rel="noopener noreferrer">
                {displayUrl(personal.github)}
              </a>
            </dd>
          </div>
          <div>
            <dt>{contact.rows.location}</dt>
            <dd>{personal.location}</dd>
          </div>
        </dl>
      </div>
    </footer>
  );
}

// "https://www.linkedin.com/in/muhibm1/" reads as "linkedin.com/in/muhibm1".
function displayUrl(url) {
  return url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
}
