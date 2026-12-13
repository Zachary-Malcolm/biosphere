import { validateAgainstSpecs, type EducationalModel, type ModelMetadata } from './contract';
import { SimRuntime, SPEED_MAX, SPEED_MIN } from './runtime';
import { demoDecay } from './models/demoDecay';

/** Minimal model: counts steps and sums dt, so time accounting is easy to check. */
interface ClockState {
  steps: number;
  t: number;
}
interface ClockParams {
  rate: number;
}
const CLOCK_META: ModelMetadata<ClockParams, { t: number }> = {
  id: 'test-clock',
  title: 'Clock',
  fidelity: 'illustrative',
  summary: 'Test clock.',
  timeUnit: 's',
  parameters: [{ key: 'rate', label: 'Rate', unit: '1', min: 0, max: 10, default: 1, description: 'x' }],
  outputs: [{ key: 't', label: 't', unit: 's', description: 'x' }],
  updateRuleSummary: 't += dt',
  assumptions: ['x'],
  limitations: ['x'],
  sources: [],
  validationNotes: [],
};
const clock: EducationalModel<ClockState, ClockParams, { t: number }> = {
  createInitialState: () => ({ steps: 0, t: 0 }),
  validateParameters: (p) => validateAgainstSpecs(p, CLOCK_META.parameters),
  step: (s, dt) => ({ steps: s.steps + 1, t: s.t + dt }),
  getObservableOutputs: (s) => ({ t: s.t }),
  reset: () => ({ steps: 0, t: 0 }),
  getModelMetadata: () => CLOCK_META,
};
const DT = 1 / 60;
const noScheduler = { request: () => 0, cancel: () => {} };
const makeClock = (
  opts: Partial<ConstructorParameters<typeof SimRuntime<ClockState, ClockParams, { t: number }>>[1]> = {},
) => new SimRuntime(clock, { seed: 1, params: { rate: 1 }, autoPlay: true, scheduler: noScheduler, ...opts });

const decayParams = { initialTokens: 400, halfLife: 3 };
const runDecay = (seed: number, frames: number[]) => {
  const rt = new SimRuntime(demoDecay, { seed, params: decayParams, autoPlay: true, scheduler: noScheduler });
  frames.forEach((f) => rt.advance(f));
  return rt;
};

describe('SimRuntime', () => {
  it('is deterministic: same seed and same steps give identical state', () => {
    const frames = Array.from({ length: 300 }, () => DT);
    expect(runDecay(7, frames).getState()).toEqual(runDecay(7, frames).getState());
    expect(runDecay(7, frames).getState()).not.toEqual(runDecay(8, frames).getState());
  });

  it('does not depend on frame rate: 30 fps and 120 fps reach the same state', () => {
    const at30 = runDecay(
      5,
      Array.from({ length: 60 }, () => 1 / 30),
    );
    const at120 = runDecay(
      5,
      Array.from({ length: 240 }, () => 1 / 120),
    );
    expect(at30.getLiveSnapshot().steps).toBe(120);
    expect(at120.getLiveSnapshot().steps).toBe(120);
    expect(at30.getState()).toEqual(at120.getState());
  });

  it('reset reproduces the same run from the same seed', () => {
    const rt = runDecay(
      11,
      Array.from({ length: 120 }, () => DT),
    );
    const first = rt.getState();
    rt.reset();
    expect(rt.getSnapshot()).toMatchObject({ steps: 0, simTime: 0, paused: true });
    rt.play();
    for (let i = 0; i < 120; i++) rt.advance(DT);
    expect(rt.getState()).toEqual(first);

    rt.reset(99);
    expect(rt.getSnapshot().seed).toBe(99);
    expect(rt.getState().remaining).toBe(decayParams.initialTokens);
  });

  it('clamps large frame gaps to 0.1 s', () => {
    const rt = makeClock();
    rt.advance(5); // e.g. returning to a background tab
    expect(rt.getLiveSnapshot().steps).toBe(6); // 0.1 s / (1/60 s)
    expect(rt.getState().t).toBeCloseTo(0.1, 9);
  });

  it('pause stops simulation time; play resumes it', () => {
    const rt = makeClock();
    rt.advance(0.05);
    rt.pause();
    const before = rt.getLiveSnapshot().simTime;
    for (let i = 0; i < 10; i++) rt.advance(DT);
    expect(rt.getLiveSnapshot().simTime).toBe(before);
    rt.play();
    rt.advance(DT);
    expect(rt.getLiveSnapshot().simTime).toBeGreaterThan(before);
  });

  it('step advances exactly one fixed step and leaves the run paused', () => {
    const rt = makeClock();
    rt.stepOnce();
    expect(rt.getSnapshot()).toMatchObject({ steps: 1, paused: true });
    expect(rt.getState().t).toBeCloseTo(DT, 12);
  });

  it('scales simulation time by speed and clamps speed to 0.25–4×', () => {
    const fast = makeClock({ speed: 2 });
    const slow = makeClock({ speed: 0.5 });
    for (let i = 0; i < 60; i++) {
      fast.advance(DT);
      slow.advance(DT);
    }
    expect(fast.getLiveSnapshot().steps).toBe(120);
    expect(slow.getLiveSnapshot().steps).toBe(30);
    fast.setSpeed(100);
    expect(fast.getSnapshot().speed).toBe(SPEED_MAX);
    fast.setSpeed(0);
    expect(fast.getSnapshot().speed).toBe(SPEED_MIN);
    fast.setSpeed(1);
    fast.nudgeSpeed(1);
    expect(fast.getSnapshot().speed).toBe(2);
    fast.nudgeSpeed(-1);
    fast.nudgeSpeed(-1);
    expect(fast.getSnapshot().speed).toBe(0.5);
  });

  it('keeps sim time exact over long runs (steps × dt, no drift)', () => {
    const rt = makeClock();
    for (let i = 0; i < 6000; i++) rt.advance(DT);
    expect(rt.getLiveSnapshot().steps).toBe(6000);
    expect(rt.getLiveSnapshot().simTime).toBe(6000 * DT);
  });

  it('notifies subscribers at most ~10 Hz while running, and once per action', () => {
    const rt = makeClock();
    const listener = vi.fn();
    rt.subscribe(listener);
    for (let i = 0; i < 60; i++) rt.advance(DT); // one second of frames
    expect(listener.mock.calls.length).toBeLessThanOrEqual(10);
    expect(listener.mock.calls.length).toBeGreaterThanOrEqual(9);
    listener.mockClear();
    rt.pause();
    rt.stepOnce();
    rt.setSpeed(2);
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it('keeps the snapshot reference stable between notifications', () => {
    const rt = makeClock();
    const a = rt.getSnapshot();
    rt.advance(DT);
    expect(rt.getSnapshot()).toBe(a);
  });

  it('rejects invalid parameters and keeps the old ones', () => {
    const rt = makeClock();
    const result = rt.setParameters({ rate: 50 });
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toMatchObject({ key: 'rate' });
    expect(rt.getParameters()).toEqual({ rate: 1 });
    expect(() => new SimRuntime(clock, { seed: 1, params: { rate: -1 }, scheduler: noScheduler })).toThrow(
      /Invalid parameters/,
    );
  });

  it('starts paused by default, so nothing moves until the learner presses Play', () => {
    const rt = new SimRuntime(clock, { seed: 1, params: { rate: 1 }, scheduler: noScheduler });
    rt.advance(DT);
    expect(rt.getSnapshot()).toMatchObject({ paused: true, steps: 0 });
  });

  it('drives itself from the frame scheduler and stops cleanly', () => {
    const queue: ((ms: number) => void)[] = [];
    const scheduler = { request: (cb: (ms: number) => void) => queue.push(cb), cancel: vi.fn() };
    const rt = new SimRuntime(clock, { seed: 1, params: { rate: 1 }, autoPlay: true, scheduler });
    rt.start();
    queue.shift()!(1000);
    queue.shift()!(1000 + 1000 / 60);
    queue.shift()!(1000 + 2000 / 60);
    expect(rt.getLiveSnapshot().steps + (rt.getState().steps - rt.getLiveSnapshot().steps)).toBe(2);
    rt.stop();
    expect(scheduler.cancel).toHaveBeenCalled();
  });
});
