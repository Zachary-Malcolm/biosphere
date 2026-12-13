/**
 * Seeded pseudo-random numbers (mulberry32, as in the look-dev spike).
 *
 * Models keep the generator's 32-bit state *inside their simulation state* so that `step` stays pure:
 *   const rng = createRng(state.rngState);  …draw…;  return { ...state, rngState: rng.state() };
 * Same seed + same calls → same numbers, on every machine.
 */

/** One mulberry32 draw: returns [value in [0, 1), next state]. Pure. */
export function mulberry32Next(state: number): [number, number] {
  const a = (state + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
}

export interface Rng {
  /** Uniform in [0, 1). */
  next(): number;
  /** Uniform in [min, max). */
  range(min: number, max: number): number;
  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number;
  /** A uniformly chosen element. Throws on an empty array. */
  pick<T>(items: readonly T[]): T;
  /** Normally distributed (Box–Muller), mean 0 and sd 1 by default. */
  normal(mean?: number, sd?: number): number;
  /** True with probability p. */
  chance(p: number): boolean;
  /** Current internal state, to store back into simulation state. */
  state(): number;
}

/** Creates a generator from a seed or a stored state (they are the same thing: any 32-bit integer). */
export function createRng(seedOrState: number): Rng {
  let s = seedOrState >>> 0;
  const next = () => {
    const [v, ns] = mulberry32Next(s);
    s = ns;
    return v;
  };
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    pick: (items) => {
      if (items.length === 0) throw new Error('pick() needs at least one item');
      return items[Math.floor(next() * items.length)];
    },
    normal: (mean = 0, sd = 1) => {
      // 1 - next() is in (0, 1], so log never sees 0.
      const u = 1 - next();
      const v = next();
      return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    chance: (p) => next() < p,
    state: () => s,
  };
}

/** Turns text (e.g. a shareable seed word) into a 32-bit seed (FNV-1a). */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
