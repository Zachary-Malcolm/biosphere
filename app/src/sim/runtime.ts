import type { EducationalModel, ValidationResult } from './contract';

export const SPEED_MIN = 0.25;
export const SPEED_MAX = 4;
export const SPEED_STEPS = [0.25, 0.5, 1, 2, 4] as const;

export interface RuntimeOptions<P> {
  seed: number;
  params: P;
  /** Simulation time per fixed step. Default 1/60. */
  fixedDt?: number;
  /** Largest real-time gap accepted per advance (tab switches, stalls). Default 0.1 s. */
  maxFrameDt?: number;
  /** Maximum UI notification rate. Default 10 Hz. */
  notifyHz?: number;
  speed?: number;
  /** Start running immediately. Default false: motion starts only when the learner presses Play. */
  autoPlay?: boolean;
  /** Frame scheduler; defaults to requestAnimationFrame. Injected in tests. */
  scheduler?: { request(cb: (nowMs: number) => void): number; cancel(id: number): void };
}

export interface RuntimeSnapshot<S, O> {
  state: S;
  outputs: O;
  /** Simulation time = steps × fixedDt (no floating-point drift from summing). */
  simTime: number;
  steps: number;
  seed: number;
  paused: boolean;
  speed: number;
}

type Listener = () => void;

/**
 * Fixed-step runtime. Real elapsed time is clamped, scaled by speed and fed into an accumulator;
 * the model is stepped in whole fixed steps, so outcomes never depend on frame rate.
 * UI subscribers are notified at most `notifyHz` times per second while running, plus once per
 * discrete action (play, pause, step, reset, speed or parameter change).
 */
export class SimRuntime<S, P extends object, O extends object> {
  readonly fixedDt: number;
  readonly maxFrameDt: number;
  private readonly notifyInterval: number;
  private readonly maxStepsPerAdvance: number;

  private state: S;
  private params: P;
  private seed: number;
  private steps = 0;
  private accumulator = 0;
  private sinceNotify = 0;
  private paused: boolean;
  private speed: number;

  private listeners = new Set<Listener>();
  private snapshot: RuntimeSnapshot<S, O>;

  private scheduler: NonNullable<RuntimeOptions<P>['scheduler']> | null;
  private frameId: number | null = null;
  private lastFrameMs: number | null = null;

  constructor(
    readonly model: EducationalModel<S, P, O>,
    options: RuntimeOptions<P>,
  ) {
    const check = model.validateParameters(options.params);
    if (!check.ok) throw new Error(`Invalid parameters: ${check.errors.map((e) => e.message).join('; ')}`);
    this.fixedDt = options.fixedDt ?? 1 / 60;
    this.maxFrameDt = options.maxFrameDt ?? 0.1;
    this.notifyInterval = 1 / (options.notifyHz ?? 10);
    this.maxStepsPerAdvance = Math.ceil((this.maxFrameDt * SPEED_MAX) / this.fixedDt) + 1;
    this.seed = options.seed >>> 0;
    this.params = options.params;
    this.paused = !options.autoPlay;
    this.speed = clampSpeed(options.speed ?? 1);
    this.state = model.createInitialState(this.seed, this.params);
    this.scheduler =
      options.scheduler ??
      (typeof requestAnimationFrame === 'function'
        ? { request: (cb) => requestAnimationFrame(cb), cancel: (id) => cancelAnimationFrame(id) }
        : null);
    this.snapshot = this.makeSnapshot();
  }

  // ---- time ---------------------------------------------------------------------------------

  /** Feed real elapsed seconds. Returns the number of fixed steps taken. */
  advance(realDt: number): number {
    if (this.paused || !(realDt > 0)) return 0;
    const clamped = Math.min(realDt, this.maxFrameDt);
    this.accumulator += clamped * this.speed;
    let taken = 0;
    // Small epsilon so 1/60 + 1/60 + 1/60 = 3 steps despite floating-point rounding.
    while (this.accumulator + 1e-9 >= this.fixedDt && taken < this.maxStepsPerAdvance) {
      this.state = this.model.step(this.state, this.fixedDt, this.params);
      this.accumulator -= this.fixedDt;
      this.steps++;
      taken++;
    }
    if (this.accumulator < 0) this.accumulator = 0;
    this.sinceNotify += clamped;
    if (this.sinceNotify + 1e-9 >= this.notifyInterval) this.emit();
    return taken;
  }

  /** Advance exactly one fixed step. Pauses first, so it works as a "frame-by-frame" control. */
  stepOnce(): void {
    this.paused = true;
    this.accumulator = 0;
    this.state = this.model.step(this.state, this.fixedDt, this.params);
    this.steps++;
    this.emit();
  }

  play(): void {
    if (!this.paused) return;
    this.paused = false;
    this.lastFrameMs = null;
    this.emit();
  }

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.accumulator = 0;
    this.emit();
  }

  togglePlay(): void {
    if (this.paused) this.play();
    else this.pause();
  }

  setSpeed(speed: number): void {
    const s = clampSpeed(speed);
    if (s === this.speed) return;
    this.speed = s;
    this.emit();
  }

  /** Move one notch along SPEED_STEPS (−1 slower, +1 faster). */
  nudgeSpeed(direction: -1 | 1): void {
    const i = SPEED_STEPS.findIndex((s) => s >= this.speed - 1e-9);
    const next = SPEED_STEPS[Math.min(SPEED_STEPS.length - 1, Math.max(0, (i === -1 ? 2 : i) + direction))];
    this.setSpeed(next);
  }

  /** Restart from a seed (the current one by default). Pauses. */
  reset(seed: number = this.seed): void {
    this.seed = seed >>> 0;
    this.state = this.model.reset(this.seed, this.params);
    this.steps = 0;
    this.accumulator = 0;
    this.paused = true;
    this.emit();
  }

  /** Validates and applies new parameters. Invalid parameters are rejected and nothing changes. */
  setParameters(params: P): ValidationResult {
    const result = this.model.validateParameters(params);
    if (result.ok) {
      this.params = params;
      this.emit();
    }
    return result;
  }

  // ---- frame loop -----------------------------------------------------------------------------

  /** Start driving `advance` from the frame scheduler. Safe to call twice. */
  start(): void {
    if (!this.scheduler || this.frameId !== null) return;
    const tick = (nowMs: number) => {
      if (this.lastFrameMs !== null) this.advance((nowMs - this.lastFrameMs) / 1000);
      this.lastFrameMs = nowMs;
      this.frameId = this.scheduler!.request(tick);
    };
    this.lastFrameMs = null;
    this.frameId = this.scheduler.request(tick);
  }

  stop(): void {
    if (this.scheduler && this.frameId !== null) this.scheduler.cancel(this.frameId);
    this.frameId = null;
    this.lastFrameMs = null;
  }

  // ---- reading --------------------------------------------------------------------------------

  /** Latest state, for per-frame presentation (3D). UI should use the throttled snapshot instead. */
  getState(): S {
    return this.state;
  }

  getParameters(): P {
    return this.params;
  }

  /** A fresh snapshot of the current moment, without notifying anyone (tests, diagnostics, exports). */
  getLiveSnapshot(): RuntimeSnapshot<S, O> {
    return this.makeSnapshot();
  }

  /** Stable between notifications (safe for useSyncExternalStore). */
  getSnapshot = (): RuntimeSnapshot<S, O> => this.snapshot;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private makeSnapshot(): RuntimeSnapshot<S, O> {
    return {
      state: this.state,
      outputs: this.model.getObservableOutputs(this.state),
      simTime: this.steps * this.fixedDt,
      steps: this.steps,
      seed: this.seed,
      paused: this.paused,
      speed: this.speed,
    };
  }

  private emit(): void {
    this.sinceNotify = 0;
    this.snapshot = this.makeSnapshot();
    for (const l of this.listeners) l();
  }
}

export function clampSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return 1;
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, speed));
}
