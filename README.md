# nareshagrawal.com

[![CI / Deploy](https://github.com/nareshagrawal/nareshagrawal.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/nareshagrawal/nareshagrawal.github.io/actions/workflows/deploy.yml)
[![Uptime check](https://github.com/nareshagrawal/nareshagrawal.github.io/actions/workflows/uptime.yml/badge.svg)](https://github.com/nareshagrawal/nareshagrawal.github.io/actions/workflows/uptime.yml)

Personal site of Naresh Agrawal, Senior Site Reliability Engineer. Live at **https://nareshagrawal.com**.

It's a small site run like a production service:

- **Static and pre-rendered.** React 19 + Vite. The page is rendered to HTML at build time, so it works without JavaScript and loads instantly.
- **Locked down.** A strict Content-Security-Policy, no CDNs or third-party scripts, and only two runtime dependencies (`react`, `react-dom`).
- **Shipped by CI.** Every change goes through a pull request with lint, tests, dependency audit and review. A deploy only counts once the live site serves the new build.
- **Monitored.** A synthetic check probes the live site hourly and after every deploy, and the status panel on the page shows the results.
- **Free to run.** Everything runs on GitHub Actions and GitHub Pages at no cost, with a guard that stops the monitor if the repo ever becomes private.

## Architecture

```mermaid
flowchart LR
  pr["Pull request<br/>(you or Dependabot)"] --> main["main branch"]
  main --> ci["CI / Deploy workflow"]
  api["GitHub API<br/>stars and languages"] -. "build time" .-> ci
  ci -- "build artifact" --> pages["GitHub Pages<br/>nareshagrawal.com"]
  pages --> visitor["Visitor's browser"]
  uptime["Uptime workflow<br/>hourly + after each deploy"] -- "probe" --> pages
  ci -. "on completion" .-> uptime
  uptime -- "uptime.json" --> data["uptime-data branch"]
  data -- "raw.githubusercontent.com" --> visitor
```

| Branch | Holds | Written by | Protection |
| --- | --- | --- | --- |
| `main` | Source code | Pull requests only | PR required, CI must pass (build + dependency review), no force-push or deletion |
| `uptime-data` | `uptime.json` only (orphan branch) | Uptime workflow, force-pushed as a single commit | No deletion |
| Feature branches | One change each | You, Claude Code, Dependabot | Deleted automatically after merge |

There is no build-output branch: the deploy job publishes the build artifact straight to GitHub Pages.

## Delivery pipeline

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

```mermaid
flowchart TD
  event{"Trigger"} -- "pull request" --> build
  event -- "push to main" --> build
  event -- "daily 06:17 UTC" --> build
  event -- "manual" --> build
  event -- "pull request" --> review["Dependency review<br/>blocks moderate+ vulnerabilities"]
  build["Build job<br/>npm ci, npm audit, lint, test,<br/>build, verify output"] --> artifact["Pages artifact"]
  artifact --> gate{"On main, not a PR?<br/>Daily run: anything changed?"}
  gate -- "no" --> done["Stop"]
  gate -- "yes" --> deploy["Deploy job<br/>actions/deploy-pages"]
  deploy --> verify["Wait until nareshagrawal.com<br/>serves the new bundle"]
```

| Trigger | What happens |
| --- | --- |
| Pull request | Build job + dependency review. Both are required to merge. |
| Push to `main` | Build job, then deploy and verify the live site (fails after 10 minutes). |
| Daily, 06:17 UTC | Rebuild to refresh GitHub stars; deploys only if the page or data differ from what is live. |
| Manual | **Run workflow** on the Actions tab. |

**Rollback:** revert the change through a pull request, or re-run an earlier successful `CI / Deploy` run to redeploy its build.

## What the build does

`npm run build` produces a fully static `dist/`:

```mermaid
flowchart LR
  fetch["fetch-github-data.mjs<br/>GitHub API to github.json"] --> client["vite build<br/>client bundle + CSP"]
  client --> ssr["vite build --ssr<br/>server bundle"]
  ssr --> prerender["prerender.mjs<br/>bake HTML into index.html"]
  prerender --> dist[("dist/")]
```

- **GitHub data: snapshot first, live stars second.** [`scripts/fetch-github-data.mjs`](scripts/fetch-github-data.mjs) calls the GitHub API in CI and writes `github.json` (stars and language breakdown per repo), which the page shows immediately. The browser then makes **one** live call (`/users/nareshagrawal/repos`) to refresh star counts, so a new star shows up without waiting for a rebuild. If GitHub is slow or rate-limited (60 requests/hour per visitor), the snapshot stays on screen. If the snapshot is missing, that same single call provides the cards.
- **Content-Security-Policy.** Injected by a Vite plugin in [`vite.config.js`](vite.config.js) at build time only, since the dev server needs inline scripts.
- **Pre-rendering.** [`src/entry-server.jsx`](src/entry-server.jsx) renders the app to HTML and [`scripts/prerender.mjs`](scripts/prerender.mjs) bakes it into `index.html`. In the browser, React hydrates that HTML instead of rendering from scratch.

## Live status panel

[`.github/workflows/uptime.yml`](.github/workflows/uptime.yml) and [`scripts/uptime-probe.mjs`](scripts/uptime-probe.mjs)

```mermaid
sequenceDiagram
  participant S as Scheduler / CI
  participant W as uptime.yml
  participant Site as nareshagrawal.com
  participant D as uptime-data branch
  participant B as Visitor's browser
  S->>W: hourly at :23, or CI / Deploy finished on main
  W->>W: cost guard (is the repo public?)
  W->>D: read uptime.json
  W->>Site: GET / (up to 3 attempts)
  Site-->>W: HTTP 200 + page content
  W->>D: force-push updated uptime.json
  alt probe failed
    W-->>S: run fails, GitHub emails an alert
  end
  B->>D: fetch uptime.json
  Note over B: bars and uptime % from real checks
```

- A check passes on HTTP 200 **and** the expected page content, so a blank or wrong page counts as down.
- `uptime.json` keeps 90 days of daily totals: checks, successes and response time.
- **Headline:** "All systems operational" unless the latest check failed in the last 2 hours. It's a static site, so if a visitor can read the page, it is being served.
- **No invented data:** the bars and uptime % come only from real checks. Days without a check stay grey.
- **When it runs:** hourly, and after every `CI / Deploy` run on `main` (each merge plus the daily rebuild). GitHub's hourly scheduler is best-effort and often skips runs, but the daily rebuild runs reliably, so every day gets at least one real check. Skipped hours mean fewer checks, never downtime.
- GitHub pauses scheduled workflows after 60 days without repository activity. If the bars stop updating, re-enable the workflow on the Actions tab.

## Security

- Content-Security-Policy as a `<meta>` tag: scripts, styles and fonts from the site itself only; network calls only to the site, `api.github.com` and `raw.githubusercontent.com`.
- No CDNs, analytics or third-party scripts. Icons are inline SVG.
- Every GitHub Action is pinned to a full commit SHA. Dependabot updates npm packages weekly and actions monthly, through the same CI.
- Workflows default to read-only. Only the jobs that need it get more:
  - The deploy job can publish to Pages (`pages: write`, `id-token: write`) but cannot write to the repository.
  - The uptime job can push its data branch (`contents: write`) and disable itself (`actions: write`).
- Branch rulesets protect `main` and `uptime-data` (see the table above).

## Cost

Free. GitHub Actions minutes are free on public repositories, and GitHub reports `billable: 0` for these workflows. Usage is about 24 to 30 uptime runs a day (around 15 seconds each), a few CI runs a day, one daily rebuild and the Dependabot runs.

If the repository is ever made private, the uptime workflow's first step notices, **disables the workflow** and leaves a warning, so it never uses paid minutes.

## Repository layout

```text
.github/
  workflows/deploy.yml      CI, deploy to Pages, post-deploy verification
  workflows/uptime.yml      synthetic check (hourly + after deploys), writes uptime-data
  dependabot.yml            weekly npm and monthly Actions updates
scripts/
  fetch-github-data.mjs     build time: GitHub API to public/github.json
  prerender.mjs             build time: bake rendered HTML into dist/index.html
  uptime-probe.mjs          uptime workflow: probe the site, update uptime.json
src/
  data/profile.js           all site content (the file to edit)
  components/               page sections: Hero, About, Focus, CaseStudies, Experience, Projects, Contact
  hooks/                    data loading (GitHub projects, uptime) and small UI behaviors
  lib/                      pure logic with tests: repo selection, language stats, uptime math
  main.jsx                  browser entry: hydrates the pre-rendered HTML
  entry-server.jsx          build-time entry used by prerender.mjs
  styles.css                all styles, light and dark themes
public/                     static files copied as-is (icons, 404 page, sitemap, manifest)
```

## Editing content

All text is in [`src/data/profile.js`](src/data/profile.js): headline, about, highlights, case studies, experience, education and which GitHub repos to feature. Wrap text in `**double asterisks**` to make it bold. Content is always rendered as text, never as HTML.

## Local development

```bash
nvm use            # Node 24 (see .nvmrc)
npm ci
npm run dev        # http://localhost:5173
npm run check      # lint + tests + production build
npm run preview    # serve dist/ locally
```

Without a `GITHUB_TOKEN`, the build fetches GitHub data anonymously. If that fails, the build continues and the page falls back to the live API.
