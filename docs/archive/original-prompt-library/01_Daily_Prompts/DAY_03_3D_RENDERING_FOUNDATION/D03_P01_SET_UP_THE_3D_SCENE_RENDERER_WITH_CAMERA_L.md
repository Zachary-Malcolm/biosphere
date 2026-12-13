# Day 03.1 — Set up the 3D scene renderer with camera, lighting, resize handling, renderer disposal and a graceful WebGL-unavailable state

**Programme day:** 03  
**Phase:** Foundation  
**Task:** 1 of 6

## Prompt for Claude Code

You are working in the BIOSPHERE repository. Act as a senior engineer responsible for a scientifically responsible interactive biology learning product.

### Objective
Set up the 3D scene renderer with camera, lighting, resize handling, renderer disposal and a graceful WebGL-unavailable state. Keep the scene isolated from app navigation.

### Required working method
1. Read `00_Project_Governance/00_MASTER_BUILD_BRIEF.md`, `00_Project_Governance/00_PROJECT_STATE.md`, and the relevant files under `02_Reference_Specifications/`.
2. Inspect the existing implementation before editing. Identify the files and components that own this capability. Do not replace working architecture just to suit a preferred pattern.
3. State a short implementation plan, including the files you expect to touch and the tests that will prove the task works.
4. Implement this task only. Keep scope controlled; do not begin later-day features or perform broad unrelated refactors.
5. Keep scientific model logic independent from rendering and UI. Any new scientific claim must have source metadata, a fidelity label, assumptions and limitations.
6. Make all visible controls functional. Include keyboard operation, touch-friendly targets, reduced-motion behaviour and a useful fallback when 3D rendering is unavailable.
7. Add or update tests. Prefer deterministic tests for model logic and interaction tests for user-visible behaviour.
8. Run the relevant tests, type-check, lint and build commands that exist in this repository. Fix regressions introduced by this task.

### Task-specific implementation guidance
- Treat the task statement above as the acceptance objective, not as permission to invent unsupported biology.
- Use the existing content schema and simulation runtime where applicable. Extend them deliberately rather than creating duplicate registries or ad-hoc state.
- For 3D work, use stable object IDs, dispose resources correctly, avoid per-frame React state updates, and keep labels legible at supported viewport sizes.
- For model work, document variables, units, parameter bounds, update rules, seed behaviour, outputs and validation notes. If numeric calibration is not available, label the model illustrative or qualitative.
- For educational copy, write for a curious learner: accurate plain-language explanation first, technical detail second, definitions for unfamiliar terms, and links to related concepts.
- For external scientific facts, record the actual source used and the claim it supports. Never fabricate citations or imply expert review that has not happened.

### Deliverables
- A working implementation integrated into the existing application.
- Tests covering the new behaviour and important edge cases.
- Updated content, model metadata or documentation where relevant.
- A concise summary of files changed, design decisions, commands run and test outcomes.
- Any scientific uncertainties or deferred items recorded in `00_Project_Governance/00_PROJECT_STATE.md`.

### Acceptance checklist
- [ ] Existing features still work.
- [ ] The task objective is demonstrably implemented, not merely scaffolded.
- [ ] No dead or misleading controls were introduced.
- [ ] Scientific claims are appropriately sourced and qualified.
- [ ] Accessibility and responsive behaviour have been considered.
- [ ] Tests and build pass, or any pre-existing failure is clearly separated.
- [ ] Project state is updated with the next prompt to run.

### Final response format
Report:
1. What you implemented.
2. Files changed.
3. Tests/build commands and exact outcomes.
4. Known limitations or scientific questions.
5. The next prompt in the sequence.

Do not claim completion if the acceptance checklist is not met. If the repository state prevents safe implementation, explain the blocker and make the smallest useful preparatory change instead.
