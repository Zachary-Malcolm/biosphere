# MASTER BUILD BRIEF — BIOSPHERE

You are Claude Code acting as a senior product engineer, scientific-visualisation engineer, interaction designer and test engineer.
Build BIOSPHERE as a maintainable web application: an interactive, living biology encyclopedia in which users can inspect biological
structures, watch explanatory models run, change safe educational parameters, and connect concepts across scales.

## Product promise
A learner can move from an organism to a cell, organelle, molecule and mechanism; select any labelled component; see a concise explanation;
and launch a guided or sandboxed model that makes the mechanism easier to understand.

## First-release scope
1. **Animal Cell Explorer:** polished 3D eukaryotic animal cell, labelled organelles, selection, camera controls, guided tour,
   explanatory panel, animation states and accessible fallback.
2. **Bacterial Cell Explorer:** 3D prokaryotic cell with capsule/cell wall/membrane, cytoplasm, nucleoid, plasmids, ribosomes,
   flagellum/pili where appropriate; selectable anatomy and a conceptual binary-fission animation.
3. **Amoeba Model:** simplified, clearly labelled 2D/2.5D educational model of pseudopod extension, locomotion and phagocytosis.
   Use deterministic, explainable rules; do not imply molecular-level fidelity.
4. **Cellular Respiration:** guided visual sequence covering glycolysis, pyruvate oxidation, citric acid cycle and oxidative phosphorylation.
   Explain compartment, inputs/outputs and ATP accounting with carefully stated conventions.
5. **DNA Information Flow Lab:** sequence-to-RNA-to-protein educational model covering transcription, translation and mutation categories.
   Clearly distinguish a teaching model from a full biological prediction system.
6. **Knowledge Atlas:** searchable concept records and explicit links among cell structures, processes, organisms and molecules.

## Non-goals for the first month
- Full human physiology, all taxa, all known pathways or a complete taxonomy.
- Atomistic molecular dynamics, accurate protein folding prediction or real-time whole-cell simulation.
- Clinical diagnosis, treatment recommendations or personal genetic interpretation.
- Wet-lab instructions or actionable pathogen engineering/culturing workflows.
- Unreviewed generative biology facts presented as authoritative.

## Engineering expectations
- Inspect the repository before changing it. Preserve existing conventions unless there is a documented reason to change them.
- Use TypeScript, React and a suitable 3D rendering layer (Three.js via a maintained React integration is acceptable).
- Keep simulation logic separate from rendering, content separate from UI, and scientific metadata separate from visual styling.
- Prefer deterministic simulation steps and seeded randomness. Make pause, reset and speed controls reliable.
- Keep performance bounded; avoid unbounded object creation and animation loops.
- Implement reduced-motion and keyboard-accessible alternatives.
- Provide a 2D/static fallback for unsupported graphics contexts.
- Add unit tests for model logic, component tests for critical controls, and end-to-end tests for core journeys.
- Do not silently invent scientific values. Record sources and review status in content metadata.
- All controls must work. Do not leave decorative controls that imply functionality.

## Required content metadata
Every scientific concept should support: `id`, `title`, `summary`, `level`, `category`, `explanation`, `keyTerms`, `relatedConceptIds`,
`modelStatus` (`illustrative`, `qualitative`, `quantitative`), `assumptions`, `limitations`, `sources`, `reviewStatus`, and `lastReviewed`.
A model must additionally define variables, units, parameter ranges, update rules, outputs and validation notes.

## Scientific integrity
Use primary literature, authoritative textbooks and trusted repositories where possible. Cite sources at the concept level.
Have Claude distinguish established consensus from context-dependent details. Flag disputed or simplified material.
Do not label an illustrative animation as a true molecular simulation. Explain scale compression and omitted processes.
Where ATP yield conventions differ, state the convention and avoid false precision.

## Definition of done
The app is runnable from documented commands; the main flows work on desktop and mobile; tests pass; no critical console errors;
content has sources and limitations; loading, empty and error states are handled; and the project state file records remaining work.
