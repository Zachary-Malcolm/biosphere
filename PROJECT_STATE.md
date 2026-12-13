# Project state

- **Current milestone:** M1, Product foundation. M1.1 ✅ done. Next: **M1.2 Content system and the 15 animal-cell records** (`docs/prompts/M1.md`).
- **Last updated:** 2026-12-13

## Commands (run inside `app/`)
| Task | Command |
|---|---|
| Dev server | `npm run dev` → http://localhost:5310 (workspace launch entry: `biosphere`) |
| Unit + component tests | `npm test` (Vitest, jsdom) |
| End-to-end smoke | `npm run test:e2e` (Playwright; builds, serves on :5311, uses local Microsoft Edge via `channel: 'msedge'`, so there's no browser download. Set `PW_CHANNEL=chromium` in CI after `npx playwright install chromium`.) |
| Lint / types / format | `npm run lint` · `npm run typecheck` · `npm run format` |
| Production build | `npm run build` → `app/dist` |
| Spike (reference only) | `npm --prefix spikes/lookdev-cell run dev` → :5300 |

## Completed
- **M0:** decisions, source library, look-dev spike, roadmap, M1 prompts.
- **M1.1 (2026-12-13):**
  - App scaffold: Vite 8, React 19, React Router 8, Zustand 5, TypeScript 6.0 (pinned because typescript-eslint doesn't support TS 7 yet), ESLint 10 flat config, Prettier, Vitest 5, Playwright 1.66.
  - Routes: `/`, `/cells/animal` (preview), `/cells/bacterial`, `/organisms/amoeba`, `/studio`, `/atlas` (honest placeholders), `/processes`, `/about-models`, 404, and a route error page.
  - Shell: nav rail with section headings and status labels; collapses to a top bar + Menu below 820 px (Escape closes, navigation closes); skip link; focus moves to `<main>` on navigation; per-page document titles.
  - Design tokens ported from the spike (`app/src/styles/tokens.css`) with scientific colour semantics and fidelity colours, 40 px targets and reduced-motion duration collapse.
  - Motion preference store (`system` / `reduce` / `full`, localStorage only) plus `useReducedMotion()` (live OS query + override) and `useWebGLAvailable()`.
  - 3D foundation: `SceneCanvas` (the only renderer creation point: DPR clamp, tone mapping, local clipping, on-demand frameloop under reduced motion), `SceneErrorBoundary`, `FitCamera` (aspect-aware fit, spike finding #9) and the fresnel membrane material. The animal-cell preview shows the membrane only, lazy-loaded.
  - `FidelityBadge` (text + distinct border style per fidelity), `StageLayout` (stage + persistent panel; stacks below 1100 px), `ContentPage`, SVG favicon.

## Test and build results (M1.1)
- `npm run lint` ✅ · `npm run typecheck` ✅
- `npm test`: **17 passed** (shell navigation, keyboard order, aria-current, focus on navigation, motion control, mobile menu, 404, WebGL fallback, reduced-motion hook ×5, camera fit ×3)
- `npm run test:e2e`: **11 passed** (all 9 routes with no console errors, the home page doesn't fetch the 3D chunk, the mobile menu journey)
- Build chunks: entry `index` **333 KB / 105 KB gzip** (React + router + app; no three.js) · `CellPreviewScene` **921 KB / 244 KB gzip** (three + R3F + drei, lazy)
- Checked in the browser at 1280×800 and 375×812. No console errors.

## Known issues / deferred
- Entry chunk at 105 KB gzip is acceptable but worth trimming later (check React Router's size in M2).
- Spike findings to apply in M1.4: ribosome LOD, rim-style selection, mobile 3D toolbar, framing the clicked instance.
- All-labels mode replaced by emphasis modes and declutter labels in M2.
- The drei dependency is installed but not yet used by the app (CameraControls and Html arrive in M1.4).

## Scientific questions needing review
- Source gaps in `docs/research/SOURCE_LIBRARY.md`: amoeba locomotion and phagocytosis, the ATP convention, the Gram-negative envelope, the representative bacterium. Four NCBI Bookshelf books are Blocked (CAPTCHA) and need a human check.
- M1.1 app copy makes no specific scientific claims beyond an "illustrative ~20 µm" scale note (consistent with S-CBBN-human).

## Waiting on Zach
1. Name check for "BIOSPHERE" before any public launch.
2. Choose a low-end test device.
3. Any potential biology reviewer.
4. Approval before creating a GitHub repo or enabling Pages (M1.5).
