// Pure helpers shared by the build-time fetch script (Node) and the browser.

export const GITHUB_API = "https://api.github.com";

// Subset of GitHub linguist colours for languages likely to appear here.
const LANGUAGE_COLORS = {
  Go: "#00ADD8",
  Python: "#3572A5",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Java: "#b07219",
  HCL: "#844FBA",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Smarty: "#f0c040",
  Mustache: "#724b3b",
  "Go Template": "#00ADD8",
  Makefile: "#427819",
  Ruby: "#701516",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
};

export const languageColor = (name) => LANGUAGE_COLORS[name] ?? "#8b949e";

/** Repos worth showing: own, not archived, not explicitly excluded. Most-starred first, then most recently pushed. */
export function selectRepos(repos, { exclude = [], limit = 6 } = {}) {
  const hidden = new Set(exclude.map((n) => n.toLowerCase()));
  return repos
    .filter((r) => !r.fork && !r.archived && !hidden.has(r.name.toLowerCase()))
    .sort(
      (a, b) =>
        (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0) ||
        Date.parse(b.pushed_at) - Date.parse(a.pushed_at),
    )
    .slice(0, limit);
}

/** Convert GitHub's {language: bytes} map into a sorted list with percentages that sum to ~100. */
export function languageBreakdown(bytesByLanguage = {}, max = 4) {
  const entries = Object.entries(bytesByLanguage).filter(([, b]) => b > 0);
  const total = entries.reduce((sum, [, b]) => sum + b, 0);
  if (!total) return [];
  const sorted = entries
    .map(([name, bytes]) => ({ name, pct: (bytes / total) * 100 }))
    .sort((a, b) => b.pct - a.pct);
  const top = sorted.slice(0, max);
  const rest = sorted.slice(max).reduce((sum, l) => sum + l.pct, 0);
  if (rest > 0) top.push({ name: "Other", pct: rest });
  return top.map((l) => ({ ...l, pct: Math.round(l.pct * 10) / 10, color: languageColor(l.name) }));
}

/** Shape of a project card. `languages` is optional: falls back to the repo's primary language. */
export function normalizeRepo(repo, languages) {
  const breakdown = languages
    ? languageBreakdown(languages)
    : repo.language
      ? [{ name: repo.language, pct: 100, color: languageColor(repo.language) }]
      : [];
  return {
    name: repo.name,
    description: repo.description ?? "",
    url: repo.html_url,
    homepage: repo.homepage || null,
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    topics: repo.topics ?? [],
    pushedAt: repo.pushed_at,
    languages: breakdown,
  };
}

/** Human-friendly "updated" label. Deterministic for a given `now` (used in tests). */
export function formatUpdated(iso, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const hours = Math.floor((now - date) / 36e5);
  if (hours < 1) return "Updated just now";
  if (hours < 24) return `Updated ${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Updated ${days} day${days === 1 ? "" : "s"} ago`;
  return `Updated ${new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date)}`;
}
