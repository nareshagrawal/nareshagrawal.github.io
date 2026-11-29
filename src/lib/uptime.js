// Uptime history for the hero status panel. Pure functions, shared by the
// scheduled probe (scripts/uptime-probe.mjs) and the browser.
//
// Data shape (uptime.json on the `uptime-data` branch):
// {
//   target: "https://nareshagrawal.com/",
//   last:   { at, ok, ms, status },
//   days:   [{ date: "YYYY-MM-DD", checks, ok, msTotal }]   // oldest first, UTC days
// }

export const UPTIME_URL =
  "https://raw.githubusercontent.com/nareshagrawal/nareshagrawal.github.io/uptime-data/uptime.json";

const dayKey = (date) => new Date(date).toISOString().slice(0, 10);

/** Fold one probe result into the history, keeping the last `keepDays` UTC days. */
export function recordCheck(data, check, { keepDays = 90 } = {}) {
  const days = Array.isArray(data?.days) ? data.days.map((d) => ({ ...d })) : [];
  const date = dayKey(check.at);
  let day = days.find((d) => d.date === date);
  if (!day) {
    day = { date, checks: 0, ok: 0, msTotal: 0 };
    days.push(day);
    days.sort((a, b) => a.date.localeCompare(b.date));
  }
  day.checks += 1;
  if (check.ok) {
    day.ok += 1;
    day.msTotal += Math.round(check.ms);
  }
  return {
    target: check.target ?? data?.target,
    last: { at: check.at, ok: check.ok, ms: Math.round(check.ms), status: check.status },
    days: days.slice(-keepDays),
  };
}

export function barLevel(pct) {
  if (pct === null) return "none";
  if (pct >= 99.9) return "ok";
  if (pct >= 99) return "warn";
  return "bad";
}

/** Bars for the last `window` days (oldest first) plus window-wide uptime and latency. */
export function summarize(data, { window = 45, now = new Date() } = {}) {
  const days = Array.isArray(data?.days) ? data.days : [];
  const byDate = new Map(days.map((d) => [d.date, d]));
  // First day with any check: days before it weren't monitored yet ("pre"), which is
  // different from a monitored day where no check happened to run ("none").
  const since = days.filter((d) => d.checks > 0).map((d) => d.date).sort()[0] ?? null;
  const bars = [];
  let checks = 0;
  let ok = 0;
  let msTotal = 0;
  for (let i = window - 1; i >= 0; i -= 1) {
    const date = dayKey(now.getTime() - i * 864e5);
    const d = byDate.get(date);
    if (d && d.checks > 0) {
      checks += d.checks;
      ok += d.ok;
      msTotal += d.msTotal;
      const pct = (d.ok / d.checks) * 100;
      bars.push({ date, pct, checks: d.checks, level: barLevel(pct) });
    } else {
      bars.push({ date, pct: null, checks: 0, level: since && date < since ? "pre" : "none" });
    }
  }
  return {
    bars,
    checks,
    uptimePct: checks ? (ok / checks) * 100 : null,
    avgMs: ok ? Math.round(msTotal / ok) : null,
    last: data?.last ?? null,
    // Only when monitoring started inside the window; otherwise the window is all history.
    since: since && bars[0].date < since ? since : null,
  };
}

/** "2026-11-28" -> "Nov 28" (UTC, like the day buckets). */
export function formatDay(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** "99.98%" style: two decimals, but never round a non-perfect score up to 100. */
export function formatPct(pct) {
  if (pct === null) return "–";
  if (pct >= 100) return "100%";
  return `${Math.min(Math.floor(pct * 100) / 100, 99.99).toFixed(2)}%`;
}

export function formatAgo(iso, now = new Date()) {
  const mins = Math.round((now - new Date(iso)) / 6e4);
  if (!Number.isFinite(mins)) return "";
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} days ago`;
}

// A failed probe only drives the headline while it is this recent; after that the
// next hourly probe (or the visitor's own page load) is the better signal.
export const RECENT_FAILURE_MS = 2 * 60 * 60 * 1000;

/**
 * Headline for the status panel. The page is a static site: if a visitor is reading this,
 * it is being served. So the headline is "operational" unless the latest probe failed
 * recently. Probe history only feeds the bars and the uptime %, which show real checks
 * only; days without checks stay grey rather than being filled in.
 */
export function statusHeadline(status, last, now = Date.now()) {
  if (status === "loading") return { tone: "pending", text: "Checking status…" };
  const age = last ? now - Date.parse(last.at) : NaN;
  if (last && !last.ok && age <= RECENT_FAILURE_MS) {
    return { tone: "bad", text: "Investigating an outage" };
  }
  return { tone: "ok", text: "All systems operational" };
}
