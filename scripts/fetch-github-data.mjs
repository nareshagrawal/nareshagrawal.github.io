#!/usr/bin/env node
// Fetches project data from the GitHub API at build time and writes public/github.json.
//
// Why build time: the browser previously made 1 + N unauthenticated API calls per
// page view, which hits GitHub's 60 requests/hour/IP limit and left stars and
// languages blank. Fetching once in CI (with GITHUB_TOKEN, 1000+ req/h) makes the
// page a static asset. The browser only calls the API itself if this file is absent.
//
// Failure policy: by default a fetch failure is a warning, not a build failure;
// the site degrades to the live-API fallback. Set GITHUB_DATA_STRICT=1 to fail hard.

import { writeFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { github } from "../src/data/profile.js";
import { GITHUB_API, selectRepos, normalizeRepo } from "../src/lib/github.js";

const OUT = fileURLToPath(new URL("../public/github.json", import.meta.url));
const TOKEN = process.env.GITHUB_TOKEN;
const STRICT = process.env.GITHUB_DATA_STRICT === "1";

async function api(path, attempt = 1) {
  const res = await fetch(`${GITHUB_API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-build",
      ...(TOKEN && { Authorization: `Bearer ${TOKEN}` }),
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return res.json();
  if (attempt < 3 && (res.status >= 500 || res.status === 429)) {
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
    return api(path, attempt + 1);
  }
  throw new Error(`GET ${path} -> ${res.status} ${res.statusText}`);
}

async function main() {
  const all = await api(`/users/${github.username}/repos?type=owner&sort=pushed&per_page=100`);
  const chosen = selectRepos(all, github);
  const repos = await Promise.all(
    chosen.map(async (repo) => normalizeRepo(repo, await api(`/repos/${repo.full_name}/languages`))),
  );
  // No timestamp in the payload: identical data => identical file => no-op deploy.
  await writeFile(OUT, JSON.stringify({ username: github.username, repos }, null, 2) + "\n");
  console.log(`github.json: wrote ${repos.length} repos (${TOKEN ? "authenticated" : "anonymous"})`);
}

main().catch(async (err) => {
  const msg = `github.json: fetch failed: ${err.message}`;
  if (STRICT) {
    console.error(msg);
    process.exit(1);
  }
  // Remove any stale file so the browser uses the live fallback rather than old data.
  await rm(OUT, { force: true });
  console.warn(`${msg} (continuing; the site will fall back to the live GitHub API)`);
});
