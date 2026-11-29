import { useEffect, useState } from "react";
import { github } from "../data/profile.js";
import { GITHUB_API, normalizeRepo, selectRepos, withLiveStars } from "../lib/github.js";

const STATIC_DATA = `${import.meta.env.BASE_URL}github.json`;
// One unauthenticated call returns every repo with its star count. No per-repo calls,
// so a visit costs 1 of the 60 requests/hour GitHub allows per visitor IP.
const LIVE_REPOS = `${GITHUB_API}/users/${github.username}/repos?type=owner&sort=pushed&per_page=100`;

async function getJSON(url, signal) {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

/** Build-time snapshot (scripts/fetch-github-data.mjs): same origin, no rate limits. */
async function loadSnapshot(signal) {
  try {
    const data = await getJSON(STATIC_DATA, signal);
    return Array.isArray(data.repos) && data.repos.length ? data.repos : null;
  } catch (err) {
    if (err.name === "AbortError") throw err;
    return null;
  }
}

/**
 * Projects for the Projects section.
 * 1. Show the build-time snapshot immediately (stars + language breakdown).
 * 2. Refresh star counts with one live API call. If GitHub is slow, rate-limited or down,
 *    the snapshot stays on screen unchanged.
 * Without a snapshot, the same single live call provides the cards (primary language only).
 *
 * @returns {{status: "loading" | "ready" | "error", projects: object[]}}
 */
export function useGitHubProjects() {
  const [state, setState] = useState({ status: "loading", projects: [] });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const snapshot = await loadSnapshot(signal);
      if (snapshot) {
        setState({ status: "ready", projects: snapshot });
        try {
          const live = await getJSON(LIVE_REPOS, signal);
          setState((s) => ({ ...s, projects: withLiveStars(s.projects, live) }));
        } catch {
          // Keep the snapshot: live stars are a nice-to-have.
        }
        return;
      }
      const repos = await getJSON(LIVE_REPOS, signal);
      setState({ status: "ready", projects: selectRepos(repos, github).map((r) => normalizeRepo(r)) });
    })().catch((err) => {
      if (err.name !== "AbortError") setState({ status: "error", projects: [] });
    });

    return () => controller.abort();
  }, []);

  return state;
}
