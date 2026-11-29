import { useEffect, useState } from "react";
import { github } from "../data/profile.js";
import { GITHUB_API, normalizeRepo, selectRepos } from "../lib/github.js";

const STATIC_DATA = `${import.meta.env.BASE_URL}github.json`;

async function getJSON(url, signal) {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function loadProjects(signal) {
  // 1) Static snapshot produced at build time: same origin, no rate limits.
  try {
    const data = await getJSON(STATIC_DATA, signal);
    if (Array.isArray(data.repos) && data.repos.length) return data.repos;
  } catch (err) {
    if (err.name === "AbortError") throw err;
  }
  // 2) Fallback: a single unauthenticated call (no per-repo language requests).
  const repos = await getJSON(
    `${GITHUB_API}/users/${github.username}/repos?type=owner&sort=pushed&per_page=100`,
    signal,
  );
  return selectRepos(repos, github).map((r) => normalizeRepo(r));
}

/** @returns {{status: "loading" | "ready" | "error", projects: object[]}} */
export function useGitHubProjects() {
  const [state, setState] = useState({ status: "loading", projects: [] });

  useEffect(() => {
    const controller = new AbortController();
    loadProjects(controller.signal)
      .then((projects) => setState({ status: "ready", projects }))
      .catch((err) => {
        if (err.name !== "AbortError") setState({ status: "error", projects: [] });
      });
    return () => controller.abort();
  }, []);

  return state;
}
