import Section from "./Section.jsx";
import Icon from "./Icon.jsx";
import { github, profile } from "../data/profile.js";
import { formatUpdated } from "../lib/github.js";
import { useGitHubProjects } from "../hooks/useGitHubProjects.js";

function LanguageBar({ languages }) {
  if (!languages.length) return <p className="muted small">No language data</p>;
  return (
    <div className="langs">
      <div className="langs__bar" role="img" aria-label={languages.map((l) => `${l.name} ${l.pct}%`).join(", ")}>
        {languages.map((l) => (
          <span key={l.name} style={{ width: `${l.pct}%`, backgroundColor: l.color }} />
        ))}
      </div>
      <ul className="langs__list">
        {languages.map((l) => (
          <li key={l.name}>
            <span className="langs__swatch" style={{ backgroundColor: l.color }} aria-hidden="true" />
            {l.name} <span className="muted">{l.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectCard({ project }) {
  return (
    <article className="card project">
      <header className="project__header">
        <h3 className="project__name">
          <a href={project.url} target="_blank" rel="noopener noreferrer">
            {project.name}
            <span className="visually-hidden"> on GitHub (opens in a new tab)</span>
          </a>
        </h3>
        <a
          className="project__stars"
          href={`${project.url}/stargazers`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.stars} star${project.stars === 1 ? "" : "s"} on GitHub`}
        >
          <Icon name="star" size={14} /> {project.stars}
        </a>
      </header>
      <p className="project__desc">{project.description || "No description provided."}</p>
      {project.topics.length > 0 && (
        <ul className="tags tags--small">
          {project.topics.slice(0, 5).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      <LanguageBar languages={project.languages} />
      <footer className="project__footer muted small">
        <span>{formatUpdated(project.pushedAt)}</span>
        {project.forks > 0 && (
          <span>
            <Icon name="fork" size={13} /> {project.forks}
          </span>
        )}
      </footer>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="card project project--skeleton" aria-hidden="true">
      <span className="skeleton skeleton--title" />
      <span className="skeleton" />
      <span className="skeleton skeleton--short" />
      <span className="skeleton skeleton--bar" />
    </div>
  );
}

export default function Projects() {
  const { status, projects } = useGitHubProjects();

  return (
    <Section id="projects" eyebrow="03 · Projects" title="Selected work on GitHub" className="section--alt">
      <div className="projects" aria-busy={status === "loading"}>
        {status === "loading" &&
          Array.from({ length: github.limit }, (_, i) => <SkeletonCard key={i} />)}
        {status === "ready" && projects.map((p) => <ProjectCard key={p.name} project={p} />)}
      </div>
      {status === "error" && (
        <p className="notice">
          GitHub's API didn't respond just now. You can browse the repositories directly on{" "}
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </p>
      )}
      <p className="projects__more">
        <a className="btn btn--outline" href={profile.links.github} target="_blank" rel="noopener noreferrer">
          <Icon name="github" /> All repositories
        </a>
      </p>
    </Section>
  );
}
