import { createRng } from '../rng';
import { validateAgainstSpecs, type EducationalModel, type ModelMetadata } from '../contract';

/**
 * demo-decay: an abstract toy for exercising the runtime. It makes NO biological claim.
 * N identical "tokens" each disappear independently with a fixed chance per unit time, so the
 * count falls roughly exponentially. Randomness comes from the seeded Rng held in state.
 */

export interface DemoDecayParams {
  initialTokens: number;
  halfLife: number;
}

export interface DemoDecayState {
  remaining: number;
  time: number;
  rngState: number;
  initial: number;
  /** Smooth expected count, integrated step by step so it stays right if the half-life changes mid-run. */
  expected: number;
}

export interface DemoDecayOutputs {
  remaining: number;
  fractionRemaining: number;
  expectedRemaining: number;
  time: number;
}

const META: ModelMetadata<DemoDecayParams, DemoDecayOutputs> = {
  id: 'demo-decay',
  title: 'Demo: random decay (abstract)',
  fidelity: 'illustrative',
  summary:
    'An abstract toy used to test the simulation engine: tokens vanish at random, so their number falls roughly by half every half-life. It does not represent any biological process.',
  timeUnit: '1 unit of abstract model time',
  parameters: [
    {
      key: 'initialTokens',
      label: 'Starting tokens',
      unit: 'count',
      min: 1,
      max: 2000,
      default: 500,
      step: 1,
      integer: true,
      description: 'How many tokens exist at the start.',
    },
    {
      key: 'halfLife',
      label: 'Half-life',
      unit: 'time units',
      min: 0.5,
      max: 60,
      default: 5,
      step: 0.5,
      description: 'Time after which, on average, half of the tokens remain.',
    },
  ],
  outputs: [
    { key: 'remaining', label: 'Tokens remaining', unit: 'count', description: 'Simulated count.' },
    {
      key: 'fractionRemaining',
      label: 'Fraction remaining',
      unit: '1',
      description: 'remaining ÷ starting tokens.',
    },
    {
      key: 'expectedRemaining',
      label: 'Expected remaining',
      unit: 'count',
      description: 'The smooth average N₀ × 2^(−t / half-life), for comparison with the random run.',
    },
    { key: 'time', label: 'Model time', unit: 'time units', description: 'Time since the start.' },
  ],
  updateRuleSummary:
    'Each step of length dt, every remaining token disappears with probability 1 − 2^(−dt / half-life), decided by the seeded random-number generator.',
  assumptions: [
    'Tokens are identical and independent.',
    'The chance of disappearing does not change over time.',
  ],
  limitations: [
    'Abstract: tokens stand for nothing biological, and the numbers mean nothing outside this demo.',
    'Exists only to test the engine and the dev panel; it is not shown to learners.',
  ],
  sources: [],
  validationNotes: [
    'Unit tests check determinism (same seed → same run), reset reproducibility, and that the mean over many seeds stays close to the expected curve.',
  ],
};

export const demoDecay: EducationalModel<DemoDecayState, DemoDecayParams, DemoDecayOutputs> = {
  createInitialState: (seed, p) => ({
    remaining: p.initialTokens,
    time: 0,
    rngState: seed >>> 0,
    initial: p.initialTokens,
    expected: p.initialTokens,
  }),
  validateParameters: (p) => validateAgainstSpecs(p, META.parameters),
  step: (s, dt, p) => {
    const keep = Math.pow(2, -dt / p.halfLife);
    const expected = s.expected * keep;
    if (s.remaining === 0) return { ...s, time: s.time + dt, expected };
    const pVanish = 1 - keep;
    const rng = createRng(s.rngState);
    let remaining = s.remaining;
    for (let i = 0; i < s.remaining; i++) if (rng.chance(pVanish)) remaining--;
    return { ...s, remaining, expected, time: s.time + dt, rngState: rng.state() };
  },
  getObservableOutputs: (s) => ({
    remaining: s.remaining,
    fractionRemaining: s.initial ? s.remaining / s.initial : 0,
    expectedRemaining: s.expected,
    time: s.time,
  }),
  reset: (seed, p) => demoDecay.createInitialState(seed, p),
  getModelMetadata: () => META,
};
