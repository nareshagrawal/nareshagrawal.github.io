# nareshagrawal.com

Personal site of Naresh Agrawal, Senior Site Reliability Engineer. Live at **https://nareshagrawal.com**.

A static React 19 + Vite site served by GitHub Pages from the `gh-pages` branch. It has two runtime dependencies (`react`, `react-dom`), uses no CDN, and ships with a strict Content-Security-Policy.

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

## CI/CD

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

| Trigger | What happens |
| --- | --- |
| Pull request | `npm ci`, `npm audit`, lint, tests, build, dependency review |
| Push to `main` | Same checks, then publish `dist/` to `gh-pages` and verify the live site serves the new build |
| Daily (06:17 UTC) | Rebuild and redeploy only if GitHub data changed (fresh star counts) |
| Manual | `workflow_dispatch` from the Actions tab |

Every action is pinned to a commit SHA, and Dependabot keeps npm packages and actions current. The `CNAME` lives in `public/`, so the custom domain survives every deploy.

**Rollback:** revert the commit on `main` and push, or reset `gh-pages` to an earlier deploy commit. Each deploy is a separate commit on that branch.

**Manual deploy (fallback):** `npm run deploy` runs all checks and publishes `dist/` to `gh-pages` with the [`gh-pages`](https://www.npmjs.com/package/gh-pages) CLI.
