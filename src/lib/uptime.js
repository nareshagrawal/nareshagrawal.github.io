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
  const byDate = new Map((Array.isArray(data?.days) ? data.days : []).map((d) => [d.date, d]));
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
      bars.push({ date, pct: null, checks: 0, level: "none" });
    }
  }
  return {
    bars,
    checks,
    uptimePct: checks ? (ok / checks) * 100 : null,
    avgMs: ok ? Math.round(msTotal / ok) : null,
    last: data?.last ?? null,
  };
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

// Probes are scheduled every 5 min, but GitHub's scheduler is best-effort.
// Never claim "operational" from data older than this.
export const STALE_AFTER_MS = 2 * 60 * 60 * 1000;

/** Headline for the status panel from the fetch state and the latest probe result. */
export function statusHeadline(status, last, now = Date.now()) {
  if (status === "loading") return { tone: "pending", text: "Checking status…" };
  if (status === "error" || !last) return { tone: "pending", text: "Status data unavailable" };
  if (!(now - Date.parse(last.at) <= STALE_AFTER_MS)) return { tone: "warn", text: "Monitoring data is stale" };
  return last.ok
    ? { tone: "ok", text: "All systems operational" }
    : { tone: "bad", text: "Investigating an outage" };
}
