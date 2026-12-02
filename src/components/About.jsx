import Section from "./Section.jsx";
import RichText from "./RichText.jsx";
import { education, profile } from "../data/profile.js";
import photo from "../assets/naresh.jpg";

export default function About() {
  return (
    <Section id="about" eyebrow="About" title="Reliability is a feature">
      <div className="about">
        {/* Wrapper carries the offset accent frame (an <img> can't have ::before). */}
        <div className="about__photo">
          <img
            src={photo}
            alt={`Portrait of ${profile.name}`}
            width="240"
            height="300"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="about__body">
          {profile.about.map((p) => (
            <p key={p.slice(0, 24)}>
              <RichText text={p} />
            </p>
          ))}
          <h3 className="about__subhead">Education</h3>
          <ul className="edu">
            {education.map((e) => (
              <li key={e.degree}>
                <div>
                  <strong>{e.degree}</strong>
                  <span className="muted"> · {e.school}</span>
                </div>
                <span className="mono muted">{e.year}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
