import Icon from "./Icon.jsx";
import { metrics, profile } from "../data/profile.js";
import { useTypewriter } from "../hooks/useTypewriter.js";

const UPTIME_BARS = 45;

function StatusBoard() {
  return (
    <aside className="status" aria-label="Impact highlights, styled as a status page">
      <div className="status__head">
        <span className="status__dot" aria-hidden="true" />
        <span className="status__title">All systems operational</span>
      </div>
      <div className="status__bars" aria-hidden="true">
        {Array.from({ length: UPTIME_BARS }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div className="status__legend" aria-hidden="true">
        <span>5+ years in production</span>
        <span>today</span>
      </div>
      <dl className="status__metrics">
        {metrics.map(({ label, value }) => (
          <div key={label} className="status__row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

export default function Hero() {
  const { typed, done } = useTypewriter("whoami");

  return (
    <section id="top" className="hero">
      <div className="hero__grid" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__prompt" aria-hidden="true">
            <span className="hero__ps1">naresh@prod:~$</span> {typed}
            <span className={`hero__caret ${done ? "is-blinking" : ""}`} />
          </p>
          <h1 className="hero__name">{profile.name}</h1>
          <p className="hero__role">
            {profile.title} <span className="hero__at">@</span> {profile.company}
          </p>
          <p className="hero__tagline">{profile.tagline}</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#experience">
              View experience <Icon name="arrowDown" size={16} />
            </a>
            <a className="btn btn--ghost" href={profile.links.github} target="_blank" rel="noopener noreferrer">
              <Icon name="github" /> GitHub
            </a>
            <a className="btn btn--ghost" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
              <Icon name="linkedin" /> LinkedIn
            </a>
          </div>
          <p className="hero__location">
            <Icon name="pin" size={15} /> {profile.location}
          </p>
        </div>
        <StatusBoard />
      </div>
    </section>
  );
}
