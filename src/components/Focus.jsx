import Section from "./Section.jsx";
import { focusAreas, toolsFocus } from "../data/profile.js";

function ToolList({ title, tools }) {
  return (
    <ul className="tags tags--small" aria-label={`${title} tools`}>
      {tools.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function ToolsCard() {
  const { title, summary, built, tools } = toolsFocus;
  return (
    <article className="card focus__card focus__card--featured">
      <div className="focus__intro">
        <p className="focus__kicker mono">$ git log --author=naresh</p>
        <h3>{title}</h3>
        <p>{summary}</p>
        <ToolList title={title} tools={tools} />
        <a className="focus__link" href="#projects">
          See public code →
        </a>
      </div>
      <div className="focus__built">
        <p className="focus__built-title">Things I've built</p>
        <ul>
          {built.map((b) => (
            <li key={b.name}>
              <strong>{b.name}</strong>
              <span>{b.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Focus() {
  return (
    <Section id="focus" eyebrow="What I do" title="Where I spend my time" className="section--alt">
      <div className="focus">
        <ToolsCard />
        {focusAreas.map(({ title, summary, tools }) => (
          <article key={title} className="card focus__card">
            <h3>{title}</h3>
            <p>{summary}</p>
            <ToolList title={title} tools={tools} />
          </article>
        ))}
      </div>
    </Section>
  );
}
