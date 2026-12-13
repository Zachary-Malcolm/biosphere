# Simulation architecture

## Separation of concerns
1. **Scientific model layer:** pure TypeScript functions, state, parameters, units and deterministic update rules.
2. **Presentation layer:** Three.js scene graph, camera, materials, labels and animations.
3. **Content layer:** typed, source-backed concept and organism records.
4. **Interaction layer:** selection, tours, controls, parameter editing and navigation.
5. **Validation layer:** model tests, visual checks and scientific review notes.

## Model contract
Each model should expose:
- `createInitialState(seed, parameters)`
- `validateParameters(parameters)`
- `step(state, dt, parameters)`
- `getObservableOutputs(state)`
- `reset(seed, parameters)`
- `getModelMetadata()` including model class, assumptions, limitations, units and references.

Keep simulation time separate from wall-clock time. Clamp `dt`, support pause/resume and avoid state mutation where practical.
Use a seeded random-number generator for reproducibility. Do not make the rendering frame rate determine scientific outcomes.

## Model fidelity labels
- **Illustrative:** visual metaphor or animation, not predictive.
- **Qualitative:** rules capture direction or relationships, not calibrated numeric predictions.
- **Quantitative:** values are parameterised, unit-aware and validated against appropriate reference data.

Do not promote a model's fidelity label without evidence and documented validation.
