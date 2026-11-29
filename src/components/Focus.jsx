import Section from "./Section.jsx";
import { focusAreas } from "../data/profile.js";

export default function Focus() {
  return (
    <Section id="focus" eyebrow="What I do" title="Where I spend my time" className="section--alt">
      <div className="focus">
        {focusAreas.map(({ title, summary, tools }) => (
          <article key={title} className="card focus__card">
            <h3>{title}</h3>
            <p>{summary}</p>
            <ul className="tags tags--small" aria-label={`${title} tools`}>
              {tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  );
}
