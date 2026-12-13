import { test, expect } from 'vitest';
import { growRoots, visibleFraction, arrivalTime, ROOT_QUALITY } from '../motion/rootGrowth.js';

const W = 1440;
const H = 900;

test('deterministic for a seed; another seed grows another system', () => {
  const a = growRoots({ seed: 7, width: W, height: H });
  const b = growRoots({ seed: 7, width: W, height: H });
  const c = growRoots({ seed: 8, width: W, height: H });
  expect(a).toEqual(b);
  expect(JSON.stringify(a)).not.toEqual(JSON.stringify(c));
});

test('grows down and outward from the top of the section', () => {
  const { roots } = growRoots({ seed: 3, width: W, height: H });
  const primaries = roots.filter((r) => r.depth === 0);
  expect(primaries.length).toBeGreaterThanOrEqual(4);
  for (const r of primaries) {
    expect(r.points[0][1]).toBeLessThanOrEqual(2);
    expect(r.points.at(-1)[1]).toBeGreaterThan(H * 0.3);
  }
  // everything stays near the section
  for (const r of roots) for (const [x, y] of r.points) {
    expect(x).toBeGreaterThan(-W * 0.1);
    expect(x).toBeLessThan(W * 1.1);
    expect(y).toBeGreaterThanOrEqual(-1);
    expect(y).toBeLessThan(H * 1.05);
  }
});

test('every root tapers from its base to its tip', () => {
  const { roots } = growRoots({ seed: 11, width: W, height: H });
  for (const r of roots) {
    expect(r.widths).toHaveLength(r.points.length);
    for (let i = 1; i < r.widths.length; i++) expect(r.widths[i]).toBeLessThanOrEqual(r.widths[i - 1] + 1e-9);
    expect(r.widths.at(-1)).toBeLessThan(r.widths[0]);
  }
});

test('it branches: laterals and finer roots, each thinner than its parent where it leaves it', () => {
  const { roots } = growRoots({ seed: 5, width: W, height: H });
  const byId = new Map(roots.map((r) => [r.id, r]));
  expect(roots.some((r) => r.depth === 1)).toBe(true);
  expect(roots.some((r) => r.depth === 2)).toBe(true);
  for (const r of roots) {
    if (r.parent === null) continue;
    const p = byId.get(r.parent);
    expect(r.depth).toBe(p.depth + 1);
    expect(r.widths[0]).toBeLessThan(p.widths[r.branchAt]);
    // it starts on the parent
    expect(r.points[0][0]).toBeCloseTo(p.points[r.branchAt][0], 6);
    expect(r.points[0][1]).toBeCloseTo(p.points[r.branchAt][1], 6);
  }
});

test('the tips lead: a lateral only starts once its parent has grown past the branch point', () => {
  const { roots } = growRoots({ seed: 9, width: W, height: H });
  const byId = new Map(roots.map((r) => [r.id, r]));
  for (const r of roots) {
    expect(r.start).toBeGreaterThanOrEqual(0);
    expect(r.end).toBeLessThanOrEqual(1);
    expect(r.end).toBeGreaterThan(r.start);
    if (r.parent === null) continue;
    const p = byId.get(r.parent);
    expect(r.start).toBeGreaterThanOrEqual(arrivalTime(p, r.branchAt) - 1e-9);
  }
});

test('fine root hairs sit on finer roots and are short and thin', () => {
  const { roots, hairs } = growRoots({ seed: 2, width: W, height: H });
  const byId = new Map(roots.map((r) => [r.id, r]));
  expect(hairs.length).toBeGreaterThan(20);
  for (const h of hairs) {
    expect(byId.get(h.root).depth).toBeGreaterThanOrEqual(1);
    expect(h.len).toBeLessThanOrEqual(9);
    expect(h.w).toBeLessThanOrEqual(0.8);
    expect(h.t).toBeGreaterThanOrEqual(arrivalTime(byId.get(h.root), h.at) - 1e-9);
  }
});

test('the amount of geometry is bounded by quality (phones get less)', () => {
  const lo = growRoots({ seed: 4, width: 390, height: 844, quality: 'low' });
  const hi = growRoots({ seed: 4, width: W, height: H, quality: 'high' });
  expect(lo.roots.length).toBeLessThanOrEqual(ROOT_QUALITY.low.maxRoots);
  expect(hi.roots.length).toBeLessThanOrEqual(ROOT_QUALITY.high.maxRoots);
  expect(lo.hairs.length).toBeLessThanOrEqual(ROOT_QUALITY.low.maxHairs);
  expect(hi.hairs.length).toBeLessThanOrEqual(ROOT_QUALITY.high.maxHairs);
  expect(lo.roots.length).toBeLessThan(hi.roots.length);
  const pts = (g) => g.roots.reduce((s, r) => s + r.points.length, 0);
  expect(pts(hi)).toBeLessThanOrEqual(ROOT_QUALITY.high.maxPoints);
});

test('visibleFraction eases from 0 to 1 between a root\'s start and end', () => {
  const r = { start: 0.2, end: 0.6 };
  expect(visibleFraction(r, 0.1)).toBe(0);
  expect(visibleFraction(r, 0.2)).toBe(0);
  expect(visibleFraction(r, 0.6)).toBe(1);
  expect(visibleFraction(r, 0.9)).toBe(1);
  let prev = 0;
  for (let t = 0.2; t <= 0.6; t += 0.01) {
    const f = visibleFraction(r, t);
    expect(f).toBeGreaterThanOrEqual(prev);
    prev = f;
  }
  // eases out: the first half of the time covers more than half of the length
  expect(visibleFraction(r, 0.4)).toBeGreaterThan(0.5);
});
