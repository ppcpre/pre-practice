# Tense time

English tense practice for the workday, with Hugo and Dex. Static PWA, no build step.

## Layout

- `public/` — the app (served as the site root)
- `scripts/check.mjs` — validates the question data and PWA files
- `.github/workflows/ci.yml` — on every push and pull request: runs the check, then Lighthouse
- `lighthouserc.json` — Lighthouse thresholds (accessibility and best practices fail the build; performance and SEO warn)

## Deploy on Cloudflare Pages (Git integration)

1. Push this repo to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create application → Pages → Connect to Git → pick this repo.
3. Build settings: framework preset **None**, build command **empty**, build output directory **`public`**.
4. Save and deploy. Every push to `main` deploys to production; other branches get preview URLs.

## Updating the app

Edit files in `public/`, bump `CACHE` in `public/sw.js` (for example `tensetime-v3`) so installed copies refresh, run `node scripts/check.mjs`, then push. The Lighthouse report is attached to each CI run as an artifact.
