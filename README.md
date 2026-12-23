# CA Water Jobs & Exam Hub

Unofficial static site for California water agency career pages and SWRCB D1/T1 and D2/T2 exam practice.

Live site: https://jadentrig.github.io/ca-water-jobs/

## Local build

```bash
npm run build
npm run verify
```

The built site is written to `out/`. GitHub Pages deploys that folder from `main` with `.github/workflows/pages.yml`.

## Data rules

- Agency links come only from `src/data/districts.json`, verified on 2026-12-22.
- Closed BC Water Jobs is not listed as an active board.
- Affiliate links stay off while `AFFILIATES_ENABLED` is `false`.
