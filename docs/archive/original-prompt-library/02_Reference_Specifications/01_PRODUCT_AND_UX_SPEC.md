# Product and UX specification

## Information architecture
- Home / Explore
- Cell Atlas: Animal cell, bacterial cell
- Organism Lab: Amoeba
- Process Library: Cellular respiration, DNA information flow
- Experiment Studio: parameter controls and resettable models
- Knowledge Atlas: search, concept pages and related links
- About the models: assumptions, limitations, references and versioning

## Core interaction pattern
The central visualisation is the primary surface. A contextual information panel explains the selected object or process.
A navigation rail or compact sidebar exposes the library. Simulation controls include play/pause, reset, speed and guided steps.
Selection must be available by click/tap and keyboard, not hover alone. Keep selected details visible until selection changes or is dismissed.

## Visual language
Scientific, calm, legible and immersive. Use a dark or neutral laboratory canvas with restrained accent colours.
Use consistent colour semantics only where meaningful and explain the legend. Do not rely on colour alone to encode meaning.
Avoid decorative HUD clutter. Prioritise accurate silhouettes, readable labels, clear scale cues and stable camera behaviour.

## Responsive behaviour
Desktop: visualisation plus persistent side panel.
Tablet: visualisation with collapsible details panel.
Mobile: stacked visualisation and details; large touch targets; no essential hover interactions.
Respect reduced-motion preferences. Provide text descriptions and a static/2D fallback.
