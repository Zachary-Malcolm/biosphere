# Look-dev spike: animal cell (2026-12-13)

A throwaway prototype. It answers "can we make a 3D cell that looks great, stays readable, and is cheap enough?"
before any product code is written. **Do not grow this into the app.** Milestone M1 builds the real app and
ports the parts worth keeping: layout generator, fresnel shader, pick resolver, look settings.

Run: `npm install` then `npm run dev` (port 5300). In this workspace, use the `biosphere-lookdev` entry in `C:\CLAUDE PROJECTS\.claude\launch.json`.

## What it contains
- A seeded, deterministic cell layout in µm units (`src/layout.ts`). Sizes are cited to the source library.
- 15 selectable structure types: membrane, nucleus, pores, nucleolus, chromatin, RER, SER, Golgi, mitochondria
  (outer membrane + cristae), lysosomes, peroxisomes, vesicles, ribosomes (2,500 instanced), centrosome, microtubules.
- Translucent illustrative look: fresnel membrane shader, clearcoat/sheen organelles, procedural environment
  lighting (no HDR download), optional bloom.
- Wedge cutaway that respects clipping during picking. Teaching-scale / true-scale toggle.
- Click and list selection with a details panel, label at the clicked point, and camera framing of the clicked instance.
- Keyboard: arrows orbit, +/− zoom, R reset, F frame, Esc clear. Motion toggle that defaults to `prefers-reduced-motion`.
  WebGL-unavailable fallback. Live perf readout (FPS, draw calls, triangles).

## Findings

| # | Question | Finding | Decision for the product |
|---|---|---|---|
| 1 | Does the "translucent illustrative" direction work? | Yes. Fresnel shell + clearcoat/sheen organelles + soft bloom on a near-black field reads as a modern 3D textbook render. | Adopt as the house look. Write it up as the 3D style guide in M1. |
| 2 | Fresnel shell vs glass transmission for the membrane | Fresnel: **42 draw calls / 223k tris**. Transmission: **54 / 355k** (it re-renders the scene) for little visible gain. | Fresnel by default. Transmission only in an optional "high quality" mode, if at all. |
| 3 | Cost of bloom | About +17 draw calls (mip-blur passes). It also washed out the selected organelle until the emissive boost was lowered. | Keep bloom, tuned. Turn it off automatically in low-quality and reduced-motion modes. Mark selection with a rim/outline, not emissive glow. |
| 4 | Thousands of small parts | 2,500 instanced ribosomes are cheap (1 draw call). But low-poly instances look like crystals up close, and too many bright dots read as noise. | Swap ribosome detail by camera distance (LOD), keep them dim, and keep counts honest in the scale note. |
| 5 | Labels | One label (the selected structure) is clean. "All labels" (15) piles up around the nucleus and is unreadable. | No always-on labels. Use group emphasis modes (energy / genetic / membrane system) and labels with leader lines pushed to the screen edge. |
| 6 | Composition | The Golgi read as an orange blob until it was moved so the default camera sees the stack edge-on. | Art direction is per camera: place structures for the hero view and tour shots, not at random. Each tour step defines its camera. |
| 7 | Picking through translucent shells | A rule that passes clicks through containers (membrane, nucleus) to the structure inside works well. Raycasts ignore clipping planes, so clipped-away hits must be filtered out. | Keep `resolvePick` and the clip-aware filter. Unit-test them in M1. |
| 8 | Framing | Framing must target the clicked *instance*, not a representative one. | Selection carries `{conceptId, instanceId/point}`. The panel uses the concept; the camera uses the instance. |
| 9 | Mobile (375×812) | The layout stacks correctly, but the cell is cropped at portrait aspect and the toolbar wraps two rows over the scene. | Fit the camera to the aspect ratio on resize. Collapse the toolbar into a menu below 600 px. |
| 10 | Scale honesty | The true-scale toggle makes ribosomes vanish and microtubules become hairlines, a striking lesson in scale compression. | Promote it to a product feature on every 3D scene. |
| 11 | Bundle | 394 KB gzipped in one chunk (three + drei + postprocessing). | Lazy-load every 3D route. The home page and Knowledge Atlas must not pay for three.js. |
| 12 | Performance evidence | 180 fps (display-capped) on an RTX 5070 Ti. No low-end data yet, and the browser pane throttles when hidden. | **Open:** test on a mid-range phone and an integrated-GPU laptop in M2. Budget until then: ≤ 60 draw calls and ≤ 300k triangles for the whole cell. |
| 13 | Stack | React 19, Vite 8, TypeScript 7, R3F 9, drei 10, three r187 and postprocessing 6 all work together. | Adopt (see `docs/DECISIONS.md`). |

## Known simplifications in the spike (all must be disclosed in the product)
- 16 mitochondria (real mammalian cells: 10³–10⁴, often networked), 90 nuclear pores (real cells have thousands),
  a few chromatin strands, and sparse ER.
- No actin cortex, intermediate filaments, plasma-membrane proteins or cytosol crowding.
- Organelle colours are an invented, explained legend. Real organelles are not these colours.
