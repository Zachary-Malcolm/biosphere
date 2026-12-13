# BIOSPHERE: handoff for Claude sessions

An interactive, living biology encyclopedia: a 3D animal cell, a bacterial cell, an amoeba lab, a cellular respiration journey and a DNA lab, all linked by a Knowledge Atlas.
**A real product** for **A-level / first-year university** learners, with a **translucent illustrative** look.

## Read first, every session
1. `PROJECT_STATE.md`: where things are and the exact next prompt.
2. `docs/DECISIONS.md`: audience, purpose, stack, licensing, review ceiling.
3. `docs/ROADMAP.md`: milestones M0–M9 and the quality bars every milestone gate applies.
4. The current milestone's prompt file: `docs/prompts/Mx.md`.
5. Specs as relevant: `docs/specs/` (product/UX, simulation architecture, science content standard, accessibility/performance, content schema).

## Non-negotiables
- **Never invent science.** Cite only sources in `docs/research/SOURCE_LIBRARY.md`. Add a source there first (status Verified, Candidate or Blocked) before citing it.
- **Never copy source text or images** (OpenStax is CC BY-NC-SA). Write every sentence ourselves.
- `reviewStatus` can be at most `source_checked`. `expert_reviewed` needs a named human reviewer.
- Every model and scene states its fidelity (illustrative / qualitative / quantitative), its scale, and what it leaves out.
- No pathogen culturing, wet-lab protocols or enhancement guidance. Virus content is structural and educational only.
- No dead controls. Keyboard and reduced-motion paths always work. No personal data (no accounts in v1).
- Performance budget for whole-cell scenes: ≤ 60 draw calls, ≤ 300k triangles; 3D routes are lazy-loaded.

## Layout
- `app/`: the product. Inside it: `npm run dev` (:5310), `npm test`, `npm run test:e2e` (Playwright via local Edge), `npm run lint`, `npm run typecheck`, `npm run build`. Every WebGL scene goes through `src/three/SceneCanvas.tsx` and is lazy-loaded from its page.
- `app/src/content/`: concept records (`concepts/<area>/<id>.ts`, one file each, registered in `concepts/index.ts`) and the `sources.ts` registry. Every claim needs a `supports` line on a Verified source; run `npm run validate:content`. UI code imports types from `content/types.ts` so zod never reaches the bundle.
- `app/src/sim/`: every simulation implements `EducationalModel` (pure `step`, randomness only via `createRng(state.rngState)`), is added to `MODELS` in `registry.ts`, and runs through `SimRuntime` / `useSimulation`. Never step a model from a render loop directly.
- `app/src/scenes/animal-cell/`: the ported cell (layout, geometry, materials, picking, store). Page-side UI lives in `app/src/routes/animal-cell/` and must not import three. Debug: `/cells/animal?debug` exposes `window.__BIOSPHERE_DEBUG__` (used by e2e).
- `spikes/lookdev-cell/`: throwaway look-dev prototype, now fully ported (don't grow it). Run `npm --prefix spikes/lookdev-cell run dev` (port 5300).
- `docs/`: decisions, roadmap, prompts, specs (incl. `06_3D_STYLE_GUIDE.md`, the look every scene follows), research, review queue, archive of the original 30-day library.
- `.github/workflows/ci.yml`: CI on every push; deploys `app/dist` to GitHub Pages from `main` with `BIOSPHERE_BASE=/<repo>/`.

## Working style
- Zach prefers big chunks per session with one verification pass at the end, over many small tested steps.
- Commit at the end of each session. Never push or create remote repos without asking.
