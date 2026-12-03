/**
 * About and How I work, side by side in one section: who he is on the left, the four numbered
 * principles on the right. The header's name link lands here.
 */
export default function AboutSection({ about, principles }) {
  return (
    <section id="about" aria-labelledby="about-heading" className="st-section">
      <div className="st-wrap st-about">
        <div className="st-col">
          <p className="st-eyebrow">{about.eyebrow}</p>
          <h2 id="about-heading" className="st-h2">
            {about.heading}
          </h2>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="st-lead">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="st-col" id="approach">
          <h2 className="st-eyebrow">{principles.eyebrow}</h2>
          <ol className="st-steps">
            {principles.items.map((item) => (
              <li key={item.number}>
                <span>{item.number}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
