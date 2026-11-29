# nareshagrawal.com

Personal site of Naresh Agrawal, Senior Site Reliability Engineer. Live at **https://nareshagrawal.com**.

A static React 19 + Vite site on GitHub Pages, deployed straight from GitHub Actions (no build-output branch). It has two runtime dependencies (`react`, `react-dom`), uses no CDN, and ships with a strict Content-Security-Policy.

## Editing content

All copy lives in [`src/data/profile.js`](src/data/profile.js): summary, experience, skills, education and the GitHub project filter. Wrap text in `**double asterisks**` to highlight it in bold. Text is rendered as text, never as HTML.

## Local development

```bash
nvm use            # or any Node >= 22 (see .nvmrc)
npm ci
npm run dev        # http://localhost:5173
npm run check      # lint + tests + production build
npm run preview    # serve dist/ locally
```

## How the Projects section gets its data

`npm run build` runs [`scripts/fetch-github-data.mjs`](scripts/fetch-github-data.mjs) first. The script calls the GitHub API once at build time (authenticated with `GITHUB_TOKEN` in CI) and writes `public/github.json` with stars and per-language byte breakdowns. The browser loads this same-origin file, so visitors never hit GitHub's 60 requests/hour anonymous rate limit. If the file is missing, the page falls back to a single live API call. If that also fails, it shows a friendly message.

## Pre-rendering

`npm run build` also server-renders the page (`src/entry-server.jsx` → `scripts/prerender.mjs`) and bakes the HTML into `dist/index.html`. All content is readable without JavaScript and visible to every crawler and link-preview bot. React then hydrates the HTML in the browser.

## Live status panel (synthetic monitoring)

The status bars in the hero show real uptime. [`.github/workflows/uptime.yml`](.github/workflows/uptime.yml) probes https://nareshagrawal.com hourly with [`scripts/uptime-probe.mjs`](scripts/uptime-probe.mjs). A probe passes on HTTP 200 with the expected content, and gets 3 attempts to ride out runner network blips. Each result goes into `uptime.json` on the orphan `uptime-data` branch as a single squashed commit (90 days of daily aggregates). The page reads that file from `raw.githubusercontent.com`. A failed probe fails the run, and GitHub emails you about the failed workflow, so the check also works as an alert.

GitHub's scheduler is best-effort and can delay or drop runs, so gaps only mean fewer checks per day, never downtime. The headline is deliberately simple: it is a static site, so if a visitor can read the page it is being served, and the panel says "All systems operational" unless the latest probe failed in the last 2 hours. The bars and the uptime percentage come only from real probe results; days without checks stay grey, and nothing is filled in.

Note: GitHub pauses scheduled workflows in repos with no activity for 60 days. If the bars stop updating, re-enable the workflow from the Actions tab.

## Cost

GitHub Actions is free for public repositories on standard runners. The run timing API reports `billable: 0` for every workflow here. Usage is roughly 24 uptime runs a day (about 15 s each), a few deploy runs a day, a daily rebuild, and weekly Dependabot runs.

If the repo is ever made private, the uptime workflow would use about 720 of GitHub Free's 2,000 minutes a month. Its first step checks visibility through the API, and on a private repo the workflow **disables itself** after one run and leaves a warning. Everything else uses only a few minutes a month.

## CI/CD

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

| Trigger | What happens |
| --- | --- |
| Pull request | `npm ci`, `npm audit`, lint, tests, build (with pre-render), dependency review |
| Push to `main` | Same checks, then deploy the build artifact with `actions/deploy-pages` and verify the live site serves the new build |
| Daily (06:17 UTC) | Rebuild; deploy only if the page or GitHub data differ from what is live (fresh star counts) |
| Manual | `workflow_dispatch` from the Actions tab |

Every action is pinned to a commit SHA, and Dependabot keeps npm packages and actions current. The deploy job can create a Pages deployment (`pages: write`, `id-token: write`) but has no write access to the repository. The custom domain is set once in **Settings → Pages** (source: GitHub Actions), so there is no `CNAME` file.

**Branch protection:** rulesets require a pull request with passing CI (build and dependency review) to change `main`, and block force-pushes and deletion. `uptime-data` cannot be deleted.

**Rollback:** revert the change on `main` through a pull request, or re-run an earlier successful `CI / Deploy` run from the Actions tab to redeploy its build.

**Manual deploy:** run `CI / Deploy` from the Actions tab (`workflow_dispatch`).
