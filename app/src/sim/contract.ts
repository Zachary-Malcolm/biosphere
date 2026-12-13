import type { ConceptSource } from '../content/types';

/** How far a model's numbers can be trusted (docs/specs/02). Never promote without documented validation. */
export type Fidelity = 'illustrative' | 'qualitative' | 'quantitative';

export interface ParameterSpec<K extends string = string> {
  key: K;
  label: string;
  /** SI or conventional unit; use '1' for dimensionless and 'count' for counts. */
  unit: string;
  min: number;
  max: number;
  default: number;
  step?: number;
  integer?: boolean;
  description: string;
}

export interface OutputSpec<K extends string = string> {
  key: K;
  label: string;
  unit: string;
  description: string;
}

export interface ModelMetadata<
  P extends object = Record<string, number>,
  O extends object = Record<string, number>,
> {
  /** Stable ID used by the registry, URLs and saved runs. Never reuse. */
  id: string;
  title: string;
  fidelity: Fidelity;
  summary: string;
  /** What one unit of simulation time stands for, e.g. "1 s of model time (abstract)". */
  timeUnit: string;
  parameters: ParameterSpec<Extract<keyof P, string>>[];
  outputs: OutputSpec<Extract<keyof O, string>>[];
  /** Plain-language summary of the update rule applied each step. */
  updateRuleSummary: string;
  assumptions: string[];
  limitations: string[];
  /** Same shape as concept sources; IDs must exist in the source registry. */
  sources: ConceptSource[];
  /** How the model was checked (tests, reference values, reviewers). */
  validationNotes: string[];
}

export interface ParameterError {
  key: string;
  message: string;
}

export type ValidationResult = { ok: true; errors: [] } | { ok: false; errors: ParameterError[] };

/**
 * The contract every educational model implements (D4, spec 02). All functions are pure:
 * no mutation of inputs, no hidden randomness (randomness comes from state via a seeded Rng),
 * no dependence on wall-clock time or frame rate.
 */
export interface EducationalModel<S, P extends object, O extends object> {
  createInitialState(seed: number, params: P): S;
  validateParameters(params: P): ValidationResult;
  /** Advance by dt units of simulation time. Must not mutate `state`. */
  step(state: S, dt: number, params: P): S;
  getObservableOutputs(state: S): O;
  /** Usually createInitialState; separate so models can keep anything that survives a reset. */
  reset(seed: number, params: P): S;
  getModelMetadata(): ModelMetadata<P, O>;
}

/** Validates numeric parameters against their specs: known keys only, finite, within range, integers where required. */
export function validateAgainstSpecs<P extends object>(params: P, specs: ParameterSpec[]): ValidationResult {
  const errors: ParameterError[] = [];
  const known = new Set(specs.map((s) => s.key));
  const values = params as Record<string, unknown>;
  for (const key of Object.keys(values)) {
    if (!known.has(key)) errors.push({ key, message: `Unknown parameter "${key}"` });
  }
  for (const spec of specs) {
    const v = values[spec.key];
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      errors.push({ key: spec.key, message: `${spec.label} must be a number` });
      continue;
    }
    if (v < spec.min || v > spec.max)
      errors.push({
        key: spec.key,
        message: `${spec.label} must be between ${spec.min} and ${spec.max} ${spec.unit}`.trim(),
      });
    if (spec.integer && !Number.isInteger(v))
      errors.push({ key: spec.key, message: `${spec.label} must be a whole number` });
  }
  return errors.length ? { ok: false, errors } : { ok: true, errors: [] };
}

/** The default value of every parameter, as an object. */
export function defaultParameters<P extends object, O extends object>(meta: ModelMetadata<P, O>): P {
  return Object.fromEntries(meta.parameters.map((p) => [p.key, p.default])) as P;
}

/** Erased model type for registries and generic UI. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyModel = EducationalModel<any, any, any>;
