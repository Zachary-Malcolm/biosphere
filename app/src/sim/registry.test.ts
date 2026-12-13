import { createRegistry, MODELS } from './registry';
import { demoDecay } from './models/demoDecay';

describe('model registry', () => {
  it('looks models up by stable ID', () => {
    expect(MODELS.get('demo-decay')).toBe(demoDecay);
    expect(MODELS.get('nope')).toBeUndefined();
  });

  it('throws on a duplicate ID', () => {
    const reg = createRegistry([demoDecay]);
    expect(() => reg.register(demoDecay)).toThrow('A model with ID "demo-decay" is already registered');
  });

  it('every registered model has complete metadata', () => {
    for (const m of MODELS.list()) {
      const meta = m.getModelMetadata();
      expect(meta.assumptions.length).toBeGreaterThan(0);
      expect(meta.limitations.length).toBeGreaterThan(0);
      expect(['illustrative', 'qualitative', 'quantitative']).toContain(meta.fidelity);
      for (const p of meta.parameters) {
        expect(p.unit).not.toBe('');
        expect(p.min).toBeLessThanOrEqual(p.default);
        expect(p.default).toBeLessThanOrEqual(p.max);
      }
      // Quantitative models must say how they were validated.
      if (meta.fidelity === 'quantitative') expect(meta.validationNotes.length).toBeGreaterThan(0);
    }
  });
});
