import Section from "./Section.jsx";
import Icon from "./Icon.jsx";
import { experience, profile } from "../data/profile.js";

export default function Experience() {
  return (
    <Section id="experience" eyebrow="Experience" title="Where I've been on call" className="section--alt">
      <ol className="journey">
        {experience.map((job) => (
          <li key={job.company} className="journey__item">
            <span className="journey__period mono">{job.period}</span>
            <div className="journey__body">
              <h3>
                <a href={job.url} target="_blank" rel="noopener noreferrer">
                  {job.company}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </h3>
              <p className="journey__roles">{job.roles.join(" → ")}</p>
              <p className="journey__summary">{job.summary}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="journey__more">
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
          Full career details on LinkedIn <Icon name="external" size={14} />
        </a>
      </p>
    </Section>
  );
}
