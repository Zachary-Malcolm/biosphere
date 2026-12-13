# BIOSPHERE roadmap (v1)

Replaces the 30-day / 180-prompt plan (archived in `docs/archive/`). Written 2026-12-13 after the research and planning phase.

**Unit of work:** one *session* = one substantial Claude Code prompt that ends with tests, a build and a commit.
Detailed prompts are written **just in time**: each milestone's prompts are drafted when the previous milestone closes
(`docs/prompts/Mx.md`). Only M1's prompts exist today.

**Estimate:** about 45 sessions to v1. Calendar time depends on how many sessions run per day and how long Zach reviews.
The number of features is not what makes this long; **visual polish is where time goes**, and the milestones budget for it.

## Quality bars applied at every milestone gate (replaces Days 24–30)
| Area | Bar |
|---|---|
| Tests | Unit tests for model logic and the pick resolver; component tests for controls; one Playwright journey per experience. All green in CI. |
| Content | `npm run validate:content` passes: every concept has a summary, explanation, key terms, fidelity label, assumptions, limitations, ≥1 source from `SOURCE_LIBRARY.md`, and `reviewStatus`. Claims Claude is unsure of go to `docs/review/REVIEW_QUEUE.md`. |
| Accessibility | Keyboard-only walkthrough, visible focus, `aria-live` panel, a text description of each scene, a reduced-motion path, a 2D/static fallback. No information carried by colour alone. |
| Performance | Whole-cell scenes ≤ 60 draw calls and ≤ 300k triangles at teaching scale. 3D routes lazy-loaded. No per-frame React state. Geometries and materials disposed on unmount (verified by a route-change test). |
| Science | Fidelity label is honest (illustrative / qualitative / quantitative). Scale note on every 3D scene. True-scale toggle where it applies. |
| Product | No dead controls. Loading, empty and error states handled. Works at 375 px and 1280 px. |

---

## M0: Research and planning ✅ (2026-12-13)
Decisions (`docs/DECISIONS.md`), source library (`docs/research/SOURCE_LIBRARY.md`), look-dev spike (`spikes/lookdev-cell/`).

## M1: Product foundation + first vertical slice (≈5 sessions)
**Goal:** a deployed app where the animal cell from the spike is a real route, driven by real content records.
1. App scaffold: routes (Home, Cell Atlas, Organism Lab, Process Library, Experiment Studio, Knowledge Atlas, About the Models), design tokens from the spike, responsive shell, WebGL and reduced-motion handling, lazy 3D routes.
2. Content system: zod schema (from `docs/specs/05_CONTENT_SCHEMA.md` + `SourceRef` IDs that point at the source library), the validation script and CI, and the citation component. Write records for the 15 cell structures (draft → source_checked).
3. Simulation core: model contract, seeded PRNG, fixed-step runtime with pause/resume/step/speed/clamped dt, an accessible control bar, unit tests and a dev diagnostics panel.
4. Animal cell route: port the spike into `src/scenes/animal-cell/` with the fixes from the spike findings (selection by concept + instance, aspect-aware camera, mobile toolbar, rim selection, ribosome LOD). The panel reads from the content store.
5. 3D style guide (`docs/specs/06_3D_STYLE_GUIDE.md`), CI pipeline, deploy to static hosting, and the About the Models page (editorial standard, scale compression, educational-use disclaimer).

**Gate:** live URL. Clicking any of the 15 structures shows sourced content. CI is green. Keyboard-only selection works.

## M2: Animal Cell Explorer, release quality (≈5 sessions)
Guided tour (camera per step, narration, next/back/exit). Emphasis modes (genetic, energy, membrane system, transport) with declutter labels. Organelle index with search and "locate in cell". Conservative motion (vesicles on microtubules, cytoplasmic jitter). 2D fallback diagram. Low-end device test (needs D-open-2). Accessibility audit.
**Gate:** the animal cell is shippable on its own. Its claims are queued for expert review.

## M3: Membrane and transport lab (≈4 sessions)
The first real model on the runtime: diffusion (gradient, permeability, particle count), osmosis (hypo/iso/hypertonic), facilitated diffusion, active transport (Na⁺/K⁺-ATPase 3:2). Qualitative fidelity. Linked from the plasma membrane in the cell.
**Gate:** determinism and boundary tests pass. Parameters have units, ranges and help text.

## M4: Bacterial Cell Explorer (≈5 sessions)
Close source gaps 4 and 5 first. *E. coli* K-12 as the named example (D8). Envelope (inner membrane, thin peptidoglycan, outer membrane), nucleoid, plasmids, 70S ribosomes, inclusions, flagella and pili as optional features. Side-by-side comparison with the animal cell, with linked selection. Binary fission sequence (FtsZ ring, septum). An abstract growth-curve explorer (lag/log/stationary/death), never strain-specific.
**Gate:** every structure says whether it is universal or variable across bacteria.

## M5: Amoeba lab (≈5 sessions)
Close source gaps 1 and 2 first. A 2.5D deformable model: pseudopod extension and retraction rules, streaming tracers, food detection, a phagocytosis state machine (contact → cup → enclosure → food vacuole → fusion with lysosome), and a contractile-vacuole cycle in a freshwater context. Food density and viscosity as conceptual parameters. Experiment mode with an observation log (session-only), and a guided investigation.
**Gate:** the rules are documented as rules, not biology. Determinism tests pass.

## M6: Cellular respiration journey (≈6 sessions)
Close source gap 3 first, and declare the ATP convention (≈30–32 ATP per glucose, depending on the shuttle, with P/O ≈ 2.5 and 1.5, stated as estimates). Glycolysis (10 steps, 2 ATP invested, 4 ATP + 2 NADH produced), pyruvate oxidation, the citric acid cycle (per turn: 2 CO₂, 3 NADH, 1 FADH₂, 1 GTP/ATP), and oxidative phosphorylation (complexes I–IV, proton gradient, ATP synthase as a conceptual rotary motor, O₂ as the terminal acceptor). **Cross-scale entry:** the mitochondrion in the animal cell zooms into this journey. This absorbs the original Day 8 mitochondrion and ATP-synthase spotlights.
**Gate:** stoichiometry bookkeeping tests pass. Derived per-glucose totals are labelled as derived.

## M7: DNA information-flow lab (≈5 sessions)
A 5′/3′-oriented sequence model with validation and length bounds, template-strand transcription (U for T), and translation with Standard Code table 1 (AUG start only, with a note that alternatives exist). A ribosome scene with A/P/E sites, which absorbs the original Day 8 ribosome spotlight. Mutation tools (substitution, insertion, deletion) and their classification (silent, missense, nonsense, frameshift), with phenotype caveats. Codon table explorer. Cross-scale entry from the nucleus and ribosomes in the cell.
**Gate:** the genetic code table is tested against NCBI table 1. Edge cases (ambiguous bases, frames, stops) are tested.

## M8: Knowledge Atlas, search, onboarding, Experiment Studio (≈5 sessions)
A concept graph with typed relationships and integrity tests. Concept pages with filters. Global search. A first-visit onboarding tour. Curated journeys ("Explore an animal cell", "How cells obtain energy", "From DNA to protein", "Meet a protist"). An Experiment Studio that launches any registered model with baseline vs changed runs and exports a Markdown/JSON summary labelled as a simulated educational result. Context-preserving links from scenes to concept pages.
**Gate:** no orphan concepts. Every model launches from the Studio. Exports include assumptions and limitations.

## M9: Release (≈4 sessions)
Expert review round (D6) and the fixes it produces. A full accessibility and performance audit on the target low-end device. Playwright journeys for all five experiences. Privacy-safe error reporting (no learner data). Dependency and licence check. User docs ("how to read a simulation"), release notes, known limitations, and the next-quarter roadmap. Name check (D-open-1).
**Gate:** the brief's definition of done, plus the review queue is empty or each remaining item is disclosed in the UI.

---

## How this differs from the original plan
- **Risk first:** the look and the 3D feasibility were proved in M0, not on Day 23.
- **Vertical slice early:** real content in a real 3D route by the end of M1, not after 4 days of setup.
- **No duplicated days:** organelle spotlights merge into the respiration and DNA milestones. Days 24/25/28/29/30 become per-milestone quality bars plus one release milestone.
- **Honest review:** `source_checked` is the ceiling without a human expert. Expert review is a scheduled release task.
- **Fewer, richer prompts:** about 45 sessions with concrete file paths and acceptance tests, written one milestone ahead.
