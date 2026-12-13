# BIOSPHERE

An interactive, living biology encyclopedia for A-level and first-year university learners. Status: **M1 built** (app shell, content system, simulation core, animal cell explorer, About the Models, CI). Next: M2, the animal cell at release quality.

- Plan: [docs/ROADMAP.md](docs/ROADMAP.md) · State: [PROJECT_STATE.md](PROJECT_STATE.md) · Decisions: [docs/DECISIONS.md](docs/DECISIONS.md)
- Sources: [docs/research/SOURCE_LIBRARY.md](docs/research/SOURCE_LIBRARY.md) · Review queue: [docs/review/REVIEW_QUEUE.md](docs/review/REVIEW_QUEUE.md)
- Look: [docs/specs/06_3D_STYLE_GUIDE.md](docs/specs/06_3D_STYLE_GUIDE.md)

## Run

```powershell
cd app; npm install; npm run dev
```

Opens on http://localhost:5310. Add `?debug` to `/cells/animal` for the test hook (`window.__BIOSPHERE_DEBUG__`).

## Test

All commands run inside `app/`.

| What | Command |
|---|---|
| Lint, types | `npm run lint`, `npm run typecheck` |
| Content check + unit/component tests | `npm test` (runs `validate:content`, then Vitest) |
| End-to-end (builds, serves on :5311) | `npm run test:e2e`. Uses the local Microsoft Edge, so no browser download. CI sets `PW_CHANNEL=chromium`. |
| Style-guide screenshots | `npx tsx scripts/capture-style-guide.ts` (needs the app on :5310 and the spike on :5300) |

## Build

```powershell
cd app; npm run build
```

Output goes to `app/dist`. The home page never loads three.js; each 3D scene is its own lazy chunk.

## Deploy

`.github/workflows/ci.yml` runs lint, typecheck, content validation, unit tests, the build and Playwright on every push and pull request. On `main` it builds with `BIOSPHERE_BASE=/<repo>/` (GitHub Pages serves project sites from a sub-path), copies `index.html` to `404.html` so deep links work, and deploys `app/dist` to GitHub Pages.

One-time setup on GitHub: create the repository, push `main`, then in **Settings → Pages** set **Source** to **GitHub Actions**.

## Look-dev prototype (reference only)

```powershell
npm --prefix spikes/lookdev-cell install; npm --prefix spikes/lookdev-cell run dev
```
