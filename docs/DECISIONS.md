# BIOSPHERE decision record

Decisions taken in the research and planning phase (2026-12-13). Change one only by adding a dated entry below it.

## D1: Audience: A-level / first-year university
- Assume GCSE biology. Name the key molecules and stages. Give deeper mechanism on demand (progressive disclosure).
- Example depth: the citric acid cycle shows inputs and outputs per turn and the key intermediates. Enzyme names sit behind "more detail".
- Every explanation has a plain-language first sentence and defines unfamiliar terms.

## D2: Purpose: a real product
- It must survive real users: legal content reuse, privacy, reliability, maintainability.
- Keep: scientific review workflow, content versioning, error handling, a deployment pipeline, release notes.
- Drop: enterprise ceremony with no user benefit (contributor programme, licence audit as its own day). It moves to a release checklist.
- **No accounts in v1.** Saved investigations live in the browser (localStorage) only, so no personal data is collected.
  Revisit accounts (and a backend such as Supabase) only after v1 has users.

## D3: Look: translucent illustrative
- Validated by the look-dev spike (`spikes/lookdev-cell/README.md`). A near-black field, fresnel membranes, clearcoat/sheen organelles and restrained bloom.
- The colour legend is functional (genetic = violet, energy = orange/coral, membrane system = blue/teal, transport = yellow, digestion = pink).
  Colour is never the only cue: names, labels and shapes carry meaning too.

## D4: Stack
| Concern | Choice | Why |
|---|---|---|
| Build | Vite 8 + TypeScript (strict) | Fast and simple. Proven in the spike. |
| UI | React 19 + React Router | Brief requirement; widely known. |
| 3D | three r187 via @react-three/fiber 9 + drei 10; postprocessing for bloom | Proven in the spike. drei gives CameraControls and Html labels. |
| App state | Zustand | Small. Keeps per-frame data out of React state. |
| Content | Typed TS modules validated by a zod schema plus `npm run validate:content` | Typos fail the build, not production. |
| Simulation | Pure TS model contract (`createInitialState / validateParameters / step / getObservableOutputs / reset / getModelMetadata`), seeded PRNG, fixed-step runtime | From the original architecture spec, which stays valid. |
| Tests | Vitest + Testing Library (unit/component), Playwright (e2e journeys) | Standard. |
| Hosting | Static hosting (GitHub Pages or Cloudflare Pages) behind a custom domain later | No server is needed for v1. |

## D5: Content licensing
- OpenStax *Biology 2e* is **CC BY-NC-SA 4.0** with an AI-use clause (as fetched on 2026-12-13). For a real product:
  **cite facts only and write every sentence and diagram ourselves.** Never paste OpenStax text or images.
- The same rule applies to every source until its licence is checked. See `docs/research/SOURCE_LIBRARY.md`.
- Molecular structures from the PDB: check each entry's terms before use. Deferred until a molecular scene needs one.

## D6: Review status ceiling
- No expert reviewer is available today. The highest status Claude can assign is `source_checked`.
- `expert_reviewed` requires a named human reviewer. **Before public launch, recruit at least one biology educator**
  (e.g. an A-level teacher or university demonstrator) to review the claims queued in each milestone's review list.

## D7: Planning method
- Replace the 30-day / 180-prompt library with **milestones and just-in-time prompts.** Each milestone gets its detailed
  prompts written once the previous milestone is done, so they can reference real files and real results.
- One prompt = one substantial session (a "big leap"), with one verification pass at the end.
- The original library is archived in `docs/archive/original-prompt-library/` for reference.
- The original specs (`docs/specs/`) stay in force, with these amendments: the D1 audience, the D3 look, and the
  quality budgets in `docs/ROADMAP.md`.

## D8: Representative examples (provisional; confirm when the milestone starts)
- Bacterium: *Escherichia coli* K-12, a Gram-negative rod with peritrichous flagella. The UI must say other bacteria differ.
- Amoeba: a generic free-living amoeba modelled on *Amoeba proteus*-type behaviour, labelled as a simplified model.
- Animal cell: a generic cultured mammalian cell, ~20 µm across (HeLa-like scale, S-CBBN-human), not any specific tissue.

## Open questions (need Zach)
1. **Name check:** "BIOSPHERE" is a common word (Biosphere 2, other products). For a real product, check the domain, app-store and trademark conflicts before launch.
2. **Low-end test device:** which phone or laptop represents the slowest device we promise to support?
3. **Reviewer:** anyone you know who could review biology content before launch?
4. **NCBI Bookshelf check:** four textbook entries need a human to open them in a browser (they show a CAPTCHA to automated tools). It takes about 5 minutes; see the Blocked table in the source library.
