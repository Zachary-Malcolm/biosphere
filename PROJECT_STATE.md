# Project state

- **Current milestone:** M1, Product foundation. M1.1 ✅ M1.2 ✅ M1.3 ✅ M1.4 ✅ M1.5 ✅ (built; the live URL waits on Zach's OK to create the GitHub repo). Next: **M2.1 Emphasis modes and declutter labels** (`docs/prompts/M2.md`).
- **Last updated:** 2026-12-13

## Commands (run inside `app/`)
| Task | Command |
|---|---|
| Dev server | `npm run dev` → http://localhost:5310 (workspace launch entry: `biosphere`). Dev-only runtime page: `/dev/sim` |
| Unit + component tests | `npm test` (runs `validate:content` first, then Vitest) |
| Content validation | `npm run validate:content` (schema, IDs, related links, sources, registry ↔ SOURCE_LIBRARY.md) |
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

## M1.5 (2026-12-13)
- **Style guide** `docs/specs/06_3D_STYLE_GUIDE.md`: the look, colour legend (and that it is invented), material recipes, lighting rig, selection, label and camera rules, scale-badge wording, motion, performance budget, with do/don't screenshots captured from the app and the spike by `app/scripts/capture-style-guide.ts`.
- **About the Models** (now a lazy route): educational-use disclaimer (not medical, not a lab protocol), fidelity labels, teaching vs true scale with real numbers, review statuses with live counts (16 source-checked, 0 expert-reviewed), how sources are chosen with live source-status counts, and every topic's sources and supported claims in expandable sections.
- **CI + deploy** `.github/workflows/ci.yml`: on every push/PR runs lint, typecheck, `npm test` (content validation + Vitest), build and the full Playwright suite (Chromium). On `main` it rebuilds with `BIOSPHERE_BASE=/<repo>/`, adds the `404.html` SPA fallback and deploys to GitHub Pages. Vite `base` comes from `BIOSPHERE_BASE` (default `/`); the router basename and favicon follow it. Checked locally: a `/biosphere/` build serves deep links, lazy chunks and navigation with no console errors. **Not yet run on GitHub**: no repo exists.
- **Polish found while capturing screenshots:** ribosome normals were never actually smoothed (mergeVertices can't merge while flat normals/UVs differ), so they still looked faceted; fixed. Cristae are now rounded discs instead of boxes. The selection rim is stronger (2.6) and whiter.
- **Science fix:** the true-scale badge implied a ribosome is ~25 nm, and the About page said so. No Verified source gives a eukaryotic ribosome's size (a known gap), so both now say microtubules ~25 nm (S-BIO2E-4.5) and compare with the bacterial ribosome, 20–30 nm (S-CBBN-machines). Logged in REVIEW_QUEUE.
- Bundle: entry **104 KB gzip**; the 16 records are now a shared `concepts` chunk (12 KB gzip) used by the cell and About pages; AboutModelsPage 2.5 KB; AnimalCellPage 4 KB; AnimalCellScene 324 KB. Budget: **42 draw calls / 243k triangles**.
- Tests: **88 Vitest** (+4 About page: disclaimer, fidelity and scale, honest review counts, every concept's sources). **16 Playwright**.
- README rewritten (run, test, build, deploy). **M2 prompts drafted** in `docs/prompts/M2.md` from what M1 actually built.

### M1 gate
- ✅ All 15 structures selectable with sourced content · ✅ keyboard-only path (e2e) · ✅ budgets met (42 / 243k).
- ⏳ **Live URL and CI green**: waiting on Zach's OK to create the GitHub repo, push `main` and set Pages to "GitHub Actions".

## M1.4 (2026-12-13)
- **Animal cell explorer** at `/cells/animal`: the spike is ported to `app/src/scenes/animal-cell/` (layout on the shared RNG, bit-identical; geometry; rim-highlight materials; `picking.ts`; Zustand `store.ts` holding `{conceptId, instance?: {point}}`). The panel reads the 16 concept records (summary, explanation, key terms, "About this part of the model" with scale/assumptions/limitations, related structures, sources, review status). The structure list is grouped by function.
- Spike findings applied: **#3** selection is a fresnel rim (onBeforeCompile on the organelle material), not an emissive wash; bloom is tuned and off under reduced motion. **#4** ribosome LOD: up to 600 ribosomes within 3.5 µm of the camera use a smoothed 80-triangle mesh, the rest a smoothed 20-triangle mesh; dimmer ribosome material. **#8** clicking frames and labels the clicked instance; the list frames the representative one. **#9** aspect-aware home view (refits on resize until the learner moves the camera); the toolbar collapses into a "View" menu under 600 px. **#11** the scene is its own lazy chunk.
- Kept: fresnel membrane, cutaway with clip-aware picking, true-scale toggle with an on-screen scale badge, keyboard (arrows and +/− only when the 3D view has focus; R, F and Esc anywhere except text fields), reduced motion (no organelle motion, instant camera moves, no bloom, demand frame loop), WebGL fallback (the structure list, each opening its concept; no "Frame" button without 3D).
- **Bug fixed from the spike:** the nucleus shells were drawn at the cell centre, 1.7 µm away from their own pores, chromatin and ER (all built around NUC_C). They are now positioned at NUC_C, and a test pins the pores to the envelope.
- **Performance (headless Edge, measured by the e2e test):** whole cell at home **42 draw calls / 236k triangles** (true scale 42 / 231k), within ≤ 60 / ≤ 300k. A unit test checks the worst case (600 near-LOD ribosomes) also stays ≤ 300k. **Memory:** mounting and unmounting the scene 5× returns `renderer.info.memory.geometries` to baseline every time (5 → 24 → 5). The debug hook `window.__BIOSPHERE_DEBUG__` exists only in dev or with `?debug` in the URL (read-only stats, camera, scene mount toggle). The perf readout shows in dev only.
- Bundle: entry **105 KB gzip** (unchanged), AnimalCellPage 16 KB gzip, AnimalCellScene **324 KB gzip** (adds postprocessing for bloom; the spike's single chunk was 394 KB).
- Tests: **84 Vitest** (+21: resolvePick ×9 covering pass-through, solid organelles and clipped hits; layout ×5 covering determinism, spike counts and pore placement; triangle budget ×2; store ×3; page fallback ×2). **16 Playwright** (+5: the M1.4 journey, the arrow-key focus rule, click-to-select in 3D, the 5-cycle memory test, the budget). All run with real WebGL in headless Edge.
- Still open from the spike: group emphasis modes and edge labels (finding #5, M2); low-end device testing (finding #12).

## M1.3 (2026-12-13)
- Simulation core in `app/src/sim/`: `rng.ts` (mulberry32, bit-identical to the spike, with range/int/pick/normal/chance, resumable from stored state so `step` stays pure, `hashSeed` for text seeds); `contract.ts` (`EducationalModel<S,P,O>`, metadata with fidelity, unit-carrying parameters and outputs, update rule, assumptions, limitations, sources, validation notes; `validateAgainstSpecs`, `defaultParameters`); `runtime.ts` (`SimRuntime`: fixed 1/60 step accumulator, frame gaps clamped to 0.1 s, speed 0.25–4×, pause/play/step/reset-to-seed, parameter changes validated, sim time = steps × dt so there is no drift, UI notified ≤ 10 Hz plus once per action, starts paused so nothing moves until Play); `registry.ts` (`MODELS`, duplicate IDs throw); `useSimulation` hook (useSyncExternalStore on the throttled snapshot; 3D reads `runtime.getState()` per frame).
- `<SimControls>`: Play/Pause, Step, Reset, speed toggles (aria-pressed), shortcuts listed on screen (Space, `.`, R, `[` `]`), which are ignored while typing or when a control has focus. `<SimDiagnostics>` renders only in dev.
- `demo-decay`: abstract illustrative toy (no biological claim, no sources) on the dev-only `/dev/sim` page, which is excluded from production builds (verified: no trace in `dist`).
- `validate:content` also checks every registered model's source IDs, assumptions and limitations.
- Tests: **63 Vitest** (+31: rng ×6 including a spike-parity check, runtime ×13 covering determinism, 30 vs 120 fps parity, reset reproducibility, 0.1 s clamp, pause, step, speed scaling and clamping, no drift over 6,000 steps, ≤ 10 Hz notifications, stable snapshot, rejected params, paused-by-default, frame scheduler; registry ×3; demo model ×4; SimControls ×5). **11 Playwright** pass. Build sizes unchanged (entry 105 KB gzip).

## M1.2 (2026-12-13)
- Content system in `app/src/content/`: zod `schema.ts` (spec 05 plus `level: structure`, defined key terms, paragraph explanations, `scaleNote`, source refs by ID with the claims each supports, `reviewedBy` required for expert_reviewed), `sources.ts` registry (36 sources: 27 verified, 4 blocked, 5 candidate) kept in step with SOURCE_LIBRARY.md, pure `validate.ts`, and `scripts/validate-content.ts`. A concept citing only non-verified sources fails, and only drafts may cite them at all.
- **16 records** (`concepts/animal-cell/`): the cell and its 15 structures, all written fresh, plain first sentence then detail, with defined key terms, assumptions, limitations and scale notes. **All 16 are `source_checked`:** every claim was checked against the live OpenStax / CBBN page by fetching it (findings recorded in SOURCE_LIBRARY.md). Claims the pages did not support were left out and queued.
- `<Citation>` and `<SourceList>` (title link, book, publisher, locator, access date, status badge with distinct border, claims behind a disclosure). Shown on the animal cell page.
- Content stays out of the home page: `/cells/animal` is now a lazy route (13 KB gzip), and zod is used only by the validator and tests (not bundled).
- Tests: **32 Vitest** (+15: validator fixtures for broken related ID, unknown source, empty limitations, invalid review status, expert without reviewer, non-verified sources, duplicates/dates; real content passes; library parsing; SourceList ×4). **11 Playwright** still pass. Build: entry 331 KB / **105 KB gzip**, AnimalCellPage 44 KB / 13 KB gzip, CellPreviewScene 921 KB / 244 KB gzip.
- CI wiring waits for M1.5 (no repo yet); `npm test` already runs the validator.

## Test and build results (M1.1)
- `npm run lint` ✅ · `npm run typecheck` ✅
- `npm test`: **17 passed** (shell navigation, keyboard order, aria-current, focus on navigation, motion control, mobile menu, 404, WebGL fallback, reduced-motion hook ×5, camera fit ×3)
- `npm run test:e2e`: **11 passed** (all 9 routes with no console errors, the home page doesn't fetch the 3D chunk, the mobile menu journey)
- Build chunks: entry `index` **333 KB / 105 KB gzip** (React + router + app; no three.js) · `CellPreviewScene` **921 KB / 244 KB gzip** (three + R3F + drei, lazy)
- Checked in the browser at 1280×800 and 375×812. No console errors.

## Known issues / deferred
- Entry chunk at 105 KB gzip is acceptable but worth trimming later (check React Router's size in M2).
- All-labels mode replaced by emphasis modes and declutter labels in M2.

## Scientific questions needing review
- Source gaps in `docs/research/SOURCE_LIBRARY.md`: amoeba locomotion and phagocytosis, the ATP convention, the Gram-negative envelope, the representative bacterium. Four NCBI Bookshelf books are Blocked (CAPTCHA) and need a human check.
- M1.1 app copy makes no specific scientific claims beyond an "illustrative ~20 µm" scale note (consistent with S-CBBN-human).

## Waiting on Zach
1. Name check for "BIOSPHERE" before any public launch.
2. Choose a low-end test device.
3. Any potential biology reviewer.
4. Approval to create the GitHub repo, push `main` and enable Pages (M1 gate). Public or private repo? (Pages on a private repo needs a paid plan.)
