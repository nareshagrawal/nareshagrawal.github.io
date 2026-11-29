import Section from "./Section.jsx";
import { caseStudies } from "../data/profile.js";

const PARTS = [
  ["challenge", "Challenge"],
  ["approach", "Approach"],
  ["outcome", "Outcome"],
];

export default function CaseStudies() {
  return (
    <Section id="work" eyebrow="Selected work" title="Problems worth solving">
      <div className="cases">
        {caseStudies.map((c) => (
          <article key={c.id} className="case card" aria-labelledby={`case-${c.id}`}>
            <div className="case__metric">
              <span className="case__value">{c.metric.value}</span>
              <span className="case__label">{c.metric.label}</span>
            </div>
            <div className="case__body">
              <p className="case__context mono">{c.context}</p>
              <h3 id={`case-${c.id}`}>{c.title}</h3>
              <dl className="case__story">
                {PARTS.map(([key, label]) => (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{c[key]}</dd>
                  </div>
                ))}
              </dl>
              <ul className="tags tags--small" aria-label="Technologies">
                {c.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
