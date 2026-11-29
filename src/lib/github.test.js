import { describe, expect, it } from "vitest";
import { formatUpdated, languageBreakdown, normalizeRepo, selectRepos } from "./github.js";

const repo = (name, extra = {}) => ({
  name,
  fork: false,
  archived: false,
  stargazers_count: 0,
  pushed_at: "2021-01-01T00:00:00Z",
  html_url: `https://github.com/u/${name}`,
  ...extra,
});

describe("selectRepos", () => {
  it("drops forks, archived and excluded repos; sorts by stars then recency; applies limit", () => {
    const out = selectRepos(
      [
        repo("old", { pushed_at: "2019-01-01T00:00:00Z" }),
        repo("forked", { fork: true, stargazers_count: 99 }),
        repo("archived", { archived: true }),
        repo("Site.github.io"),
        repo("popular", { stargazers_count: 6 }),
        repo("recent", { pushed_at: "2023-01-01T00:00:00Z" }),
      ],
      { exclude: ["site.github.io"], limit: 3 },
    );
    expect(out.map((r) => r.name)).toEqual(["popular", "recent", "old"]);
  });
});

describe("languageBreakdown", () => {
  it("returns sorted percentages and folds the tail into Other", () => {
    const out = languageBreakdown({ A: 10, B: 50, C: 20, D: 10, E: 5, F: 5 });
    expect(out.map((l) => l.name)).toEqual(["B", "C", "A", "D", "Other"]);
    expect(out[0].pct).toBe(50);
    expect(out.at(-1).pct).toBe(10);
    expect(out.every((l) => l.color.startsWith("#"))).toBe(true);
  });

  it("handles empty input", () => {
    expect(languageBreakdown({})).toEqual([]);
    expect(languageBreakdown(undefined)).toEqual([]);
  });
});

describe("normalizeRepo", () => {
  it("uses the primary language when no breakdown is supplied", () => {
    const out = normalizeRepo(repo("x", { language: "Go", stargazers_count: 4 }));
    expect(out.stars).toBe(4);
    expect(out.languages).toEqual([{ name: "Go", pct: 100, color: "#00ADD8" }]);
  });

  it("tolerates a repo with no language and no description", () => {
    const out = normalizeRepo(repo("y", { language: null, description: null }));
    expect(out.languages).toEqual([]);
    expect(out.description).toBe("");
  });
});

describe("formatUpdated", () => {
  const now = new Date("2026-11-28T12:00:00Z");
  it.each([
    ["2026-11-28T11:30:00Z", "Updated just now"],
    ["2026-11-28T09:00:00Z", "Updated 3 hours ago"],
    ["2026-11-27T11:00:00Z", "Updated 1 day ago"],
    ["2021-06-14T00:00:00Z", "Updated Jun 2021"],
    ["not-a-date", ""],
  ])("%s -> %s", (iso, expected) => {
    expect(formatUpdated(iso, now)).toBe(expected);
  });
});
