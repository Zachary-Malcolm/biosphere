# BIOSPHERE — Claude Code build programme

A 30-day, staged build plan for a polished, scientifically responsible interactive biology encyclopedia.
The library contains **180 individual Claude Code prompts** (six prompts per day), plus project specifications,
architecture guidance, scientific-integrity rules, acceptance gates and handover templates.

## How to use this library

1. Open the BIOSPHERE repository in Claude Code.
2. Start with `00_Project_Governance/00_MASTER_BUILD_BRIEF.md`.
3. Work through the daily files in numerical order. Run each prompt separately; do not paste the entire month into one conversation.
4. At the beginning of a new work session, ask Claude Code to read `00_PROJECT_STATE.md`, the current day's file and the relevant specification.
5. After each prompt, inspect the changed files, run the stated tests and update `00_PROJECT_STATE.md`.
6. Do not advance past a day’s acceptance gate until the gate passes. If a gate fails, use the relevant prompt to fix it before continuing.
7. Commit working milestones to Git. Use small commits and keep the app runnable.

## Important scope and realism

A month is enough to create a strong first release and a credible foundation, not a complete simulation of all known biology.
This plan targets a polished vertical slice: an animal-cell explorer, a bacterial-cell explorer, a carefully scoped amoeba behaviour demo,
a guided cellular-respiration experience, and a DNA information-flow lab. The wider encyclopedia is architected as an extensible library.

The simulations are **educational models**, not medical tools and not molecular-dynamics engines. Every model must expose its assumptions,
units, simplifications and limits. Avoid claiming atomistic accuracy where the implementation uses illustrative geometry or rule-based behaviour.
The project is about safe educational biology; do not implement pathogen culturing protocols, wet-lab procedures, or operational guidance
for increasing pathogen fitness, transmissibility, host range or resistance.

## Suggested daily cadence

Six prompts per day are intentionally granular:
- A: inspect / plan
- B: implement core capability
- C: implement interaction or content
- D: visual polish / accessibility
- E: tests / scientific validation
- F: documentation / integration / checkpoint

Some days use a different order where appropriate. Each prompt asks Claude Code to inspect the existing repository first and preserve working features.
