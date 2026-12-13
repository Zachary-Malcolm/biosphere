# Accessibility and performance checklist

- Keyboard-operable navigation, selection, camera reset and simulation controls.
- Visible focus indicators and semantic button/input labels.
- Do not encode state by colour alone; include text and shape cues.
- Respect `prefers-reduced-motion`; offer pause and static alternatives.
- Provide text alternatives for meaningful visualisations and a structured description of selected structures.
- Maintain readable contrast and scalable text.
- Lazy-load heavy 3D scenes; dispose of geometries, materials, textures and event listeners.
- Cap particle/object counts and simulation step work.
- Avoid layout shifts; show loading and WebGL fallback states.
- Test at narrow mobile widths and on a lower-powered device profile.
