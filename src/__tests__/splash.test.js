import { test, expect } from 'vitest';
import { createSplash, splashState, landings, GRAVITY, splashCount } from '../hero/splash.js';

test('particle budget scales with quality', () => {
  expect(splashCount('full', 1)).toBeGreaterThan(splashCount('lite', 1));
  expect(splashCount('full', 0.5)).toBeLessThan(splashCount('full', 1));
  expect(splashCount('lite', 0.3)).toBeGreaterThanOrEqual(24);
});

test('a crown, a central jet and spray, all launched upward', () => {
  const ps = createSplash(120, 7);
  expect(ps).toHaveLength(120);
  const kinds = new Set(ps.map((p) => p.kind));
  expect([...kinds].sort()).toEqual(['crown', 'jet', 'spray']);
  for (const p of ps) expect(p.vy).toBeGreaterThan(0);
  const jet = ps.filter((p) => p.kind === 'jet');
  for (const p of jet) expect(p.t0).toBeGreaterThan(0.1); // the jet rises after the crown
});

test('droplets arc and fall back: height 0 at launch and landing, positive between', () => {
  const [p] = createSplash(30, 3);
  const land = p.t0 + (2 * p.vy) / GRAVITY;
  expect(splashState(p, p.t0).y).toBeCloseTo(0, 6);
  expect(splashState(p, (p.t0 + land) / 2).y).toBeGreaterThan(0);
  expect(splashState(p, land + 0.01).landed).toBe(true);
});

test('every droplet lands exactly once, making a secondary ripple', () => {
  const ps = createSplash(80, 11);
  let n = 0;
  let t = 0;
  while (t < 3) {
    n += landings(ps, t, t + 1 / 60).length;
    t += 1 / 60;
  }
  expect(n).toBe(80);
});
