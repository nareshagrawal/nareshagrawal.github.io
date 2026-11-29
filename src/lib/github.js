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

const languageColor = (name) => LANGUAGE_COLORS[name] ?? "#8b949e";

/**
 * Repos worth showing: own, not archived, not explicitly excluded. The `featured` repo
 * (name or {repo}) comes first regardless of stars; then the top `limit` others,
 * most-starred first, then most recently pushed.
 */
export function selectRepos(repos, { exclude = [], limit = 6, featured } = {}) {
  const hidden = new Set(exclude.map((n) => n.toLowerCase()));
  const featuredName = (typeof featured === "string" ? featured : featured?.repo)?.toLowerCase();
  const eligible = repos.filter((r) => !r.fork && !r.archived && !hidden.has(r.name.toLowerCase()));
  const pinned = eligible.filter((r) => r.name.toLowerCase() === featuredName);
  const rest = eligible
    .filter((r) => r.name.toLowerCase() !== featuredName)
    .sort(
      (a, b) =>
        (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0) ||
        (Date.parse(b.pushed_at) || 0) - (Date.parse(a.pushed_at) || 0),
    )
    .slice(0, limit);
  return [...pinned, ...rest];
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

/**
 * Update star counts on already-loaded project cards from a live `/users/:user/repos`
 * response. Only stars change; everything else stays from the build-time snapshot.
 * Returns the same array when nothing changed, so React can skip the re-render.
 */
export function withLiveStars(projects, liveRepos) {
  if (!Array.isArray(liveRepos)) return projects;
  const live = new Map(liveRepos.map((r) => [String(r?.name).toLowerCase(), r?.stargazers_count]));
  let changed = false;
  const next = projects.map((p) => {
    const stars = live.get(p.name.toLowerCase());
    if (!Number.isInteger(stars) || stars < 0 || stars === p.stars) return p;
    changed = true;
    return { ...p, stars };
  });
  return changed ? next : projects;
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
