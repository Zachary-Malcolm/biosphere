import { createRng, hashSeed, mulberry32Next } from './rng';

describe('rng', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    const a = createRng(123);
    const b = createRng(123);
    const c = createRng(124);
    const seqA = Array.from({ length: 5 }, () => a.next());
    expect(Array.from({ length: 5 }, () => b.next())).toEqual(seqA);
    expect(Array.from({ length: 5 }, () => c.next())).not.toEqual(seqA);
  });

  it('matches the spike generator, so layouts port unchanged', () => {
    // Reference: spikes/lookdev-cell/src/layout.ts mulberry32(7), first three draws.
    function spike(seed: number) {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    const ref = spike(7);
    const ours = createRng(7);
    for (let i = 0; i < 3; i++) expect(ours.next()).toBe(ref());
  });

  it('can resume from stored state (pure step pattern)', () => {
    const r = createRng(9);
    r.next();
    const saved = r.state();
    const expected = r.next();
    expect(createRng(saved).next()).toBe(expected);
    expect(mulberry32Next(saved)[0]).toBe(expected);
  });

  it('keeps helpers in range', () => {
    const r = createRng(1);
    for (let i = 0; i < 2000; i++) {
      const v = r.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      const x = r.range(-2, 3);
      expect(x).toBeGreaterThanOrEqual(-2);
      expect(x).toBeLessThan(3);
      const n = r.int(1, 6);
      expect(Number.isInteger(n) && n >= 1 && n <= 6).toBe(true);
    }
    expect(['a', 'b', 'c']).toContain(r.pick(['a', 'b', 'c']));
    expect(() => r.pick([])).toThrow();
  });

  it('normal() has roughly the requested mean and spread', () => {
    const r = createRng(2024);
    const xs = Array.from({ length: 20000 }, () => r.normal(10, 2));
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
    expect(mean).toBeCloseTo(10, 1);
    expect(sd).toBeCloseTo(2, 1);
  });

  it('hashes text seeds stably', () => {
    expect(hashSeed('mitochondria')).toBe(hashSeed('mitochondria'));
    expect(hashSeed('a')).not.toBe(hashSeed('b'));
  });
});
