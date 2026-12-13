# 3D style guide: "translucent illustrative"

How every BIOSPHERE 3D scene should look and behave. It comes from the look-dev spike (`spikes/lookdev-cell/README.md`, findings #1–#13) and the animal cell explorer that ported it (M1.4). Screenshots are captured from the real app and spike with `npx tsx app/scripts/capture-style-guide.ts`, so re-run that after visual changes.

## 1. The look
A modern 3D textbook render: translucent shells you can see into, glossy solid organelles, soft bloom, on a near-black field (`#060a14`). Containers (membranes, envelopes) are mostly transparent at the centre and bright at the rim, so the interior stays visible. Solid structures read as objects: smooth, slightly glossy, never flat-shaded.

| Do: whole cell, cutaway on, teaching scale | Do: the same view at true scale |
|---|---|
| ![Whole cell](img/do-home.png) | ![True scale](img/do-true-scale.png) |

## 2. Colour legend (invented, and we say so)
Colours group structures **by function**. They are not real colours (organelles have no colour of their own), and colour is never the only cue: every structure is also named in the list, the label and the panel.

| Group | Token | Hex | Structures |
|---|---|---|---|
| Boundary / membranes | `--sci-membrane` | `#4fb3ff` / `#8fd3ff` | plasma membrane, rough ER |
| Genetic information | `--sci-genetic` | `#b48cff` | nucleus, chromatin, nucleolus, nuclear pores |
| Energy | `--sci-energy` | `#ff7a59` | mitochondria |
| Processing | `--sci-processing` | `#ffb347` | Golgi apparatus |
| Transport | `--sci-transport` | `#ffd966` | vesicles |
| Digestion | `--sci-digestion` | `#ff5fa2` | lysosomes |
| Oxidation | `--sci-oxidation` | `#9be15d` | peroxisomes |
| Structure | `--sci-structure` | `#7fa8ff` | microtubules (centrioles are white) |
| Protein synthesis | (neutral) | `#b9c6de` | ribosomes: deliberately dim and neutral, because thousands of bright dots read as noise |

Source of truth: `app/src/scenes/animal-cell/structures.ts` (`PALETTE`) and `app/src/styles/tokens.css`.

## 3. Material recipes
| Recipe | Use for | Settings |
|---|---|---|
| **Fresnel shell** (`three/materials/fresnel.ts`) | containers: membrane, nuclear envelope | transparent, no depth write, double-sided, clipping on; base alpha 0.035–0.08, rim 0.35–0.7, power 1.6–2.4. Selection raises the rim (`uBoost`), never the fill. |
| **Organelle** (`scenes/animal-cell/materials.ts`) | solid structures | MeshPhysical: roughness ~0.38, clearcoat 0.7, sheen 0.6, emissive = base colour at 0.12. Carries the selection rim (see §5). |
| **Translucent organelle** | ER sheets, mitochondrial outer membrane, vesicles | the organelle recipe with opacity 0.45–0.85; no depth write for large sheets. |
| **Dim particle** | ribosomes | no clearcoat or sheen, roughness 0.75, emissive 0.04. |

Never use glass transmission by default: it costs ~12 more draw calls and ~130k triangles (finding #2) for little visible gain.

## 4. Lighting rig
Ambient 0.35 · key directional (12, 18, 10) at 1.6 · cool fill (−14, −6, −10) at 0.7, `#6fa8ff` · a one-frame environment of three Lightformers (soft rect above-front, pink ring left, blue rect behind) for the clearcoat reflections · ACES filmic tone mapping. **Bloom** (`intensity 0.7`, threshold 0.6, mipmap blur) is on by default and **off under reduced motion** and in any future low-quality mode.

## 5. Selection and hover
Mark selection with a **rim**, not a colour wash (finding #3). Hover = half-strength rim; selected = full rim plus one label at the clicked point.

| Do: rim highlight + one label at the clicked instance | Don't: emissive wash (spike) |
|---|---|
| ![Rim selection](img/do-selected-rim.png) | ![Emissive selection](img/dont-emissive-selection.png) |

## 6. Labels (finding #5)
- One label at a time: the selected structure, placed **at the instance the learner clicked** (finding #8).
- No "all labels" mode. Fifteen labels pile up around the nucleus and none can be read. Use group emphasis modes and leader-line labels pushed to the screen edge instead (M2).
- Labels are pill-shaped, `rgba(8,12,24,0.85)` with a colour dot. They never take pointer events.

| Don't: all labels at once (spike) |
|---|
| ![All labels](img/dont-all-labels.png) |

## 7. Camera rules (findings #6, #8, #9)
- **Art-direct the home view.** Place structures for the camera, not at random: the Golgi was moved so the stack reads edge-on from home. Every future tour step defines its own camera.
- **Fit to the aspect ratio.** The home distance fits a 10.6 µm sphere into the narrower field of view, and refits on resize until the learner moves the camera.
- **Frame the instance, not the type.** Clicking frames the clicked point; choosing from the list frames the representative.
- Reduced motion: camera moves are instant.
- Below 600 px the toolbar collapses into a "View" menu.

| Do: phone, whole cell fits | Don't: phone, cropped (spike) |
|---|---|
| ![Mobile fit](img/do-mobile-fit.png) | ![Portrait crop](img/dont-portrait-crop.png) |

## 8. Scale honesty
- Every 3D scene shows a **scale badge** and a **true-scale toggle** (finding #10).
- Badge wording, teaching scale: *"Teaching scale: ribosomes and microtubules drawn ~4× larger · cell ≈ 20 µm"*. True scale: *"True scale: microtubules (~25 nm across) and ribosomes at real size, almost invisible"*.
- Counts are reduced for readability and performance. Each concept's `scaleNote` and limitations must say so, and the review queue watches those numbers.

## 9. Motion
Gentle and optional: mitochondria drift slightly, a few vesicles run along microtubules, the membrane barely breathes. With reduced motion, none of it runs, the frame loop renders on demand, and bloom is off. Motion never encodes data in an illustrative scene.

## 10. Performance budget (findings #11, #12)
- Whole-cell scene: **≤ 60 draw calls, ≤ 300k triangles**. Current animal cell: **42 / ~240k** (measured in e2e).
- Many small parts: instance them, with distance LOD (ribosomes: smoothed 80-triangle mesh within 3.5 µm of the camera, at most 600; smoothed 20-triangle mesh elsewhere).
- 3D code is a lazy chunk per route; the home page never loads three.js.
- Dispose all geometries and materials on unmount (checked by the 5-cycle e2e memory test).
- Still open: real measurements on a mid-range phone and an integrated-GPU laptop.
