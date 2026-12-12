import { test, expect } from 'vitest';
import { phaseAt, TIMELINE, INTRO_MS, PHASE_BOUNDS } from '../hero/phases.js';

const KEYS = ['fall', 'splash', 'sink', 'dissolve', 'soil', 'roots', 'headline'];
const at = (ms) => phaseAt(ms / INTRO_MS);

test('timeline: logo exit, then soil + roots (roots at half the old speed), then the headline', () => {
  expect(TIMELINE).toEqual({ logo: 3150, soil: 1050, roots: 2100, headline: 840 });
  expect(TIMELINE.roots).toBe(TIMELINE.soil * 2); // roots used to grow with the soil
  expect(INTRO_MS).toBe(3150 + 2100 + 840);
});

test('the logo keeps its old pacing (fall .12, splash .22, sink .5 of the old .75)', () => {
  expect(at(3150 * (0.12 / 0.75)).fall).toBeCloseTo(1, 6);
  expect(at(3150 * (0.5 / 0.75)).sink).toBeCloseTo(1, 6);
  expect(at(3150 * (0.5 / 0.75)).dissolve).toBeCloseTo(0, 6);
  expect(at(3150).dissolve).toBe(1);
  expect(at(3150).soil).toBe(0);
  expect(at(3150).roots).toBe(0);
  expect(PHASE_BOUNDS.at(-1)).toBeCloseTo(3150 / INTRO_MS, 6);
});

test('roots grow over 2.1 s, starting with the soil', () => {
  expect(at(3150 + 1050).roots).toBeCloseTo(0.5, 6);
  expect(at(3150 + 1050).soil).toBe(1);
  expect(at(3150 + 2100).roots).toBe(1);
});

test('the headline appears only once the roots are fully grown', () => {
  for (let ms = 0; ms <= 3150 + 2100; ms += 50) expect(at(ms).headline, `${ms}ms`).toBe(0);
  expect(at(3150 + 2100 + 420).headline).toBeCloseTo(0.5, 6);
  expect(phaseAt(1).headline).toBe(1);
  expect(phaseAt(1).roots).toBe(1);
});

test('progress 0: nothing has happened', () => {
  const p = phaseAt(0);
  for (const k of KEYS) expect(p[k], k).toBe(0);
});

test('every phase is monotonic in progress', () => {
  let prev = phaseAt(0);
  for (let i = 1; i <= 200; i++) {
    const cur = phaseAt(i / 200);
    for (const k of KEYS) expect(cur[k], `${k}@${i}`).toBeGreaterThanOrEqual(prev[k]);
    prev = cur;
  }
});

test('clamps out-of-range progress', () => {
  expect(phaseAt(-1)).toEqual(phaseAt(0));
  expect(phaseAt(2)).toEqual(phaseAt(1));
});
