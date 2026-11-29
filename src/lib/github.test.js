import { describe, expect, it } from "vitest";
import { languageBreakdown, normalizeRepo, selectRepos, withLiveStars } from "./github.js";

describe("withLiveStars", () => {
  const projects = [
    { name: "Weather-Alert-API", stars: 0, languages: [{ name: "Java" }] },
    { name: "Other", stars: 2, languages: [] },
  ];

  it("updates only star counts, matching names case-insensitively", () => {
    const out = withLiveStars(projects, [{ name: "weather-alert-api", stargazers_count: 1, language: "Go" }]);
    expect(out[0]).toEqual({ name: "Weather-Alert-API", stars: 1, languages: [{ name: "Java" }] });
    expect(out[1]).toBe(projects[1]);
  });

  it("returns the same array when nothing changed or the response is unusable", () => {
    expect(withLiveStars(projects, [{ name: "Other", stargazers_count: 2 }])).toBe(projects);
    expect(withLiveStars(projects, { message: "API rate limit exceeded" })).toBe(projects);
    expect(withLiveStars(projects, [{ name: "Other", stargazers_count: "9" }, null])).toBe(projects);
  });
});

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

  it("sorts a repo with no push date last instead of scrambling the order", () => {
    const out = selectRepos(
      [repo("none", { pushed_at: null }), repo("newer", { pushed_at: "2024-01-01T00:00:00Z" }), repo("older")],
      { limit: 3 },
    );
    expect(out.map((r) => r.name)).toEqual(["newer", "older", "none"]);
  });
});

describe("selectRepos featured", () => {
  it("puts the featured repo first regardless of stars, without counting it toward the limit", () => {
    const out = selectRepos(
      [repo("a", { stargazers_count: 5 }), repo("b", { stargazers_count: 3 }), repo("Weather", { stargazers_count: 0 })],
      { limit: 1, featured: { repo: "weather" } },
    );
    expect(out.map((r) => r.name)).toEqual(["Weather", "a"]);
  });

  it("ignores a featured repo that is excluded, forked or missing", () => {
    const out = selectRepos([repo("a"), repo("f", { fork: true })], { limit: 5, featured: "f" });
    expect(out.map((r) => r.name)).toEqual(["a"]);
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
