import { defaultParameters } from '../contract';
import { demoDecay } from './demoDecay';

const meta = demoDecay.getModelMetadata();
const params = defaultParameters(meta);

describe('demo-decay model', () => {
  it('reports parameter validation errors', () => {
    const bad = demoDecay.validateParameters({ initialTokens: 2.5, halfLife: 0 });
    expect(bad.ok).toBe(false);
    expect(bad.errors.map((e) => e.key).sort()).toEqual(['halfLife', 'initialTokens']);
    expect(bad.errors.find((e) => e.key === 'initialTokens')?.message).toMatch(/whole number/);
    const unknown = demoDecay.validateParameters({ ...params, extra: 1 } as never);
    expect(unknown.errors).toEqual([{ key: 'extra', message: 'Unknown parameter "extra"' }]);
    expect(demoDecay.validateParameters(params)).toEqual({ ok: true, errors: [] });
  });

  it('is pure: step never mutates its input', () => {
    const s0 = demoDecay.createInitialState(3, params);
    const copy = structuredClone(s0);
    demoDecay.step(s0, 1 / 60, params);
    expect(s0).toEqual(copy);
  });

  it('averages close to the expected curve over many seeds', () => {
    const p = { initialTokens: 200, halfLife: 1 };
    let total = 0;
    const runs = 40;
    for (let seed = 1; seed <= runs; seed++) {
      let s = demoDecay.createInitialState(seed, p);
      for (let i = 0; i < 60; i++) s = demoDecay.step(s, 1 / 60, p); // one half-life
      total += s.remaining;
    }
    expect(total / runs).toBeGreaterThan(90);
    expect(total / runs).toBeLessThan(110);
    let s = demoDecay.createInitialState(1, p);
    for (let i = 0; i < 60; i++) s = demoDecay.step(s, 1 / 60, p);
    expect(demoDecay.getObservableOutputs(s).expectedRemaining).toBeCloseTo(100, 6);
  });

  it('is labelled illustrative and makes no source claims', () => {
    expect(meta.fidelity).toBe('illustrative');
    expect(meta.sources).toEqual([]);
  });
});
