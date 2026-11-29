import Section from "./Section.jsx";
import RichText from "./RichText.jsx";
import Icon from "./Icon.jsx";
import { experience } from "../data/profile.js";

export default function Experience() {
  return (
    <Section id="experience" eyebrow="02 · Experience" title="Where I've been on call">
      <ol className="timeline">
        {experience.map((job) => (
          <li key={job.company} className="timeline__item">
            <div className="timeline__company">
              <h3>
                <a href={job.url} target="_blank" rel="noopener noreferrer">
                  {job.company}
                  <Icon name="external" size={14} />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </h3>
              <p className="muted">{job.location}</p>
            </div>
            <div className="timeline__roles">
              {job.roles.map((role) => (
                <article key={role.title + role.period} className="role">
                  <header className="role__header">
                    <h4>{role.title}</h4>
                    <span className="role__period mono">{role.period}</span>
                  </header>
                  <ul className="role__highlights">
                    {role.highlights.map((h) => (
                      <li key={h}>
                        <RichText text={h} />
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
