import { test, expect } from 'vitest';
import { phaseAt, PHASE_BOUNDS } from '../hero/phases.js';

const KEYS = ['fall', 'splash', 'sink', 'dissolve', 'soil', 'headline'];

test('boundaries match the spec table', () => {
  expect(PHASE_BOUNDS).toEqual([0, 0.12, 0.22, 0.5, 0.75, 1]);
});
test('progress 0: nothing has happened', () => {
  const p = phaseAt(0);
  for (const k of KEYS) expect(p[k], k).toBe(0);
});
test('fall completes at 0.12', () => {
  expect(phaseAt(0.12).fall).toBe(1);
});
test('sink done and dissolve not started at 0.5', () => {
  const p = phaseAt(0.5);
  expect(p.sink).toBe(1);
  expect(p.dissolve).toBe(0);
});
test('headline fully shown at 1', () => {
  expect(phaseAt(1).headline).toBe(1);
  expect(phaseAt(0.79).headline).toBe(0);
});
test('every phase is monotonic in progress', () => {
  let prev = phaseAt(0);
  for (let i = 1; i <= 100; i++) {
    const cur = phaseAt(i / 100);
    for (const k of KEYS) expect(cur[k], `${k}@${i}`).toBeGreaterThanOrEqual(prev[k]);
    prev = cur;
  }
});
test('clamps out-of-range progress', () => {
  expect(phaseAt(-1)).toEqual(phaseAt(0));
  expect(phaseAt(2)).toEqual(phaseAt(1));
});
