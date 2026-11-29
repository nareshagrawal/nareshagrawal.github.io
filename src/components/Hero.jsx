import Icon from "./Icon.jsx";
import { metrics, profile } from "../data/profile.js";
import { useTypewriter } from "../hooks/useTypewriter.js";
import { useUptime } from "../hooks/useUptime.js";
import { formatAgo, formatPct, summarize } from "../lib/uptime.js";

const WINDOW_DAYS = 45;
const PLACEHOLDER_BARS = Array.from({ length: WINDOW_DAYS }, (_, i) => ({ date: `d${i}`, pct: null, checks: 0, level: "none" }));

function headline(status, last) {
  if (status === "loading") return { tone: "pending", text: "Checking status…" };
  if (status === "error" || !last) return { tone: "pending", text: "Status data unavailable" };
  return last.ok
    ? { tone: "ok", text: "All systems operational" }
    : { tone: "bad", text: "Investigating an outage" };
}

function StatusBoard() {
  const { status, data } = useUptime();
  // Date-dependent output only after data loads, so pre-rendered HTML hydrates cleanly.
  const summary =
    status === "ready"
      ? summarize(data, { window: WINDOW_DAYS })
      : { bars: PLACEHOLDER_BARS, uptimePct: null, avgMs: null, last: null };
  const head = headline(status, summary.last);

  return (
    <aside className="status" aria-label="Live status of this site and career highlights">
      <div className="status__head">
        <span className={`status__dot status__dot--${head.tone}`} aria-hidden="true" />
        <span className="status__title" role="status">
          {head.text}
        </span>
        {summary.last && (
          <span className="status__checked">checked {formatAgo(summary.last.at)}</span>
        )}
      </div>

      <div className="status__bars" role="img" aria-label={`Daily uptime of nareshagrawal.com over the last ${WINDOW_DAYS} days`}>
        {summary.bars.map((b) => (
          <span
            key={b.date}
            className={`status__bar status__bar--${b.level}`}
            title={status !== "ready" ? undefined : b.pct === null ? `${b.date}: no data` : `${b.date}: ${formatPct(b.pct)} of ${b.checks} checks`}
          />
        ))}
      </div>
      <div className="status__legend">
        <span>{WINDOW_DAYS} days ago</span>
        <span>
          {summary.uptimePct === null ? (
            status === "loading" ? "loading…" : "collecting data"
          ) : (
            <>
              <strong>{formatPct(summary.uptimePct)}</strong> uptime
              {summary.avgMs !== null && <> · {summary.avgMs} ms avg</>}
            </>
          )}
        </span>
        <span>today</span>
      </div>
      <p className="status__note">
        Real synthetic checks of this site every 15 min,{" "}
        <a href={`${profile.links.github}/nareshagrawal.github.io/blob/main/.github/workflows/uptime.yml`} target="_blank" rel="noopener noreferrer">
          run from GitHub Actions
        </a>
        .
      </p>

      <p className="status__subhead">Career highlights</p>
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
            <a className="btn btn--primary" href="#work">
              See my work <Icon name="arrowDown" size={16} />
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
