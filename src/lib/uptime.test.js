import { describe, expect, it } from "vitest";
import { RECENT_FAILURE_MS, barLevel, formatAgo, formatDay, formatPct, recordCheck, statusHeadline, summarize } from "./uptime.js";

describe("recordCheck", () => {
  it("aggregates checks per UTC day and tracks the last result", () => {
    let data = {};
    data = recordCheck(data, { at: "2026-11-27T23:50:00Z", ok: true, ms: 120.4, status: 200, target: "t" });
    data = recordCheck(data, { at: "2026-11-28T00:05:00Z", ok: true, ms: 80, status: 200 });
    data = recordCheck(data, { at: "2026-11-28T00:20:00Z", ok: false, ms: 10000, status: 503 });
    expect(data.target).toBe("t");
    expect(data.days).toEqual([
      { date: "2026-11-27", checks: 1, ok: 1, msTotal: 120 },
      { date: "2026-11-28", checks: 2, ok: 1, msTotal: 80 },
    ]);
    expect(data.last).toEqual({ at: "2026-11-28T00:20:00Z", ok: false, ms: 10000, status: 503 });
  });

  it("keeps only the most recent days and does not mutate its input", () => {
    const input = { days: [{ date: "2026-01-01", checks: 1, ok: 1, msTotal: 1 }] };
    const out = recordCheck(input, { at: "2026-01-02T00:00:00Z", ok: true, ms: 5 }, { keepDays: 1 });
    expect(out.days.map((d) => d.date)).toEqual(["2026-01-02"]);
    expect(input.days[0].checks).toBe(1);
  });
});

describe("summarize", () => {
  const now = new Date("2026-11-28T12:00:00Z");
  it("builds a fixed-length window with gaps for missing days", () => {
    const s = summarize(
      {
        days: [
          { date: "2026-11-26", checks: 4, ok: 4, msTotal: 400 },
          { date: "2026-11-28", checks: 100, ok: 99, msTotal: 9900 },
          { date: "2026-01-01", checks: 9, ok: 0, msTotal: 0 }, // outside window
        ],
        last: { ok: true },
      },
      { window: 3, now },
    );
    expect(s.bars.map((b) => b.level)).toEqual(["ok", "none", "warn"]);
    expect(s.checks).toBe(104);
    expect(s.uptimePct).toBeCloseTo((103 / 104) * 100);
    expect(s.avgMs).toBe(100);
    expect(s.last).toEqual({ ok: true });
  });

  it("marks days before monitoring started as 'pre', separate from monitored days with no check", () => {
    const s = summarize(
      { days: [{ date: "2026-11-26", checks: 2, ok: 2, msTotal: 200 }, { date: "2026-11-28", checks: 1, ok: 1, msTotal: 90 }] },
      { window: 4, now },
    );
    expect(s.bars.map((b) => b.level)).toEqual(["pre", "ok", "none", "ok"]);
    expect(s.since).toBe("2026-11-26");
  });

  it("reports no 'since' when the whole window is monitored history", () => {
    const s = summarize({ days: [{ date: "2026-11-20", checks: 1, ok: 1, msTotal: 1 }] }, { window: 3, now });
    expect(s.bars.map((b) => b.level)).toEqual(["none", "none", "none"]);
    expect(s.since).toBeNull();
  });

  it("tolerates missing or malformed data", () => {
    const s = summarize({ repos: [] }, { window: 2, now });
    expect(s.bars).toHaveLength(2);
    expect(s.uptimePct).toBeNull();
    expect(s.avgMs).toBeNull();
    expect(s.last).toBeNull();
  });
});

describe("formatting", () => {
  it("never rounds an imperfect uptime up to 100%", () => {
    expect(formatPct(100)).toBe("100%");
    expect(formatPct(99.9999)).toBe("99.99%");
    expect(formatPct(98.765)).toBe("98.76%");
    expect(formatPct(null)).toBe("–");
  });

  it("formats a UTC day for the legend", () => {
    expect(formatDay("2026-11-28")).toBe("Nov 28");
  });

  it("classifies bars", () => {
    expect([barLevel(100), barLevel(99.5), barLevel(90), barLevel(null)]).toEqual(["ok", "warn", "bad", "none"]);
  });

  it("formats relative check times", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    expect(formatAgo("2026-11-28T11:53:00Z", now)).toBe("7 min ago");
    expect(formatAgo("2026-11-28T09:00:00Z", now)).toBe("3 h ago");
    expect(formatAgo("bad", now)).toBe("");
  });
});

describe("statusHeadline", () => {
  const now = Date.parse("2026-11-28T12:00:00Z");
  const at = (msAgo) => new Date(now - msAgo).toISOString();
  it.each([
    ["loading", null, "pending", "Checking status…"],
    // The page loaded, so the site is serving even if the history can't be fetched.
    ["error", null, "ok", "All systems operational"],
    ["ready", null, "ok", "All systems operational"],
    ["ready", { ok: true, at: at(10 * 60e3) }, "ok", "All systems operational"],
    ["ready", { ok: true, at: at(3 * 864e5) }, "ok", "All systems operational"],
    ["ready", { ok: false, at: at(10 * 60e3) }, "bad", "Investigating an outage"],
    ["ready", { ok: false, at: at(RECENT_FAILURE_MS) }, "bad", "Investigating an outage"],
    // An old failure is superseded by the visitor's own successful page load.
    ["ready", { ok: false, at: at(RECENT_FAILURE_MS + 1) }, "ok", "All systems operational"],
    ["ready", { ok: false, at: "garbage" }, "ok", "All systems operational"],
  ])("%s %j -> %s", (status, last, tone, text) => {
    expect(statusHeadline(status, last, now)).toEqual({ tone, text });
  });
});
