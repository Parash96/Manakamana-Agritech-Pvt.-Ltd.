import { test, expect } from 'vitest';
import { WIND_DIR, gustAt, windState } from '../hero/wind.js';

const samples = (fn, from = 0, to = 120, dt = 1 / 30) => {
  const out = [];
  for (let t = from; t <= to; t += dt) out.push(fn(t));
  return out;
};

test('the wind blows one way: a unit vector, left to right across the screen and slightly away', () => {
  expect(Math.hypot(WIND_DIR[0], WIND_DIR[1])).toBeCloseTo(1, 6);
  expect(WIND_DIR[0]).toBeGreaterThan(0.7);
  expect(WIND_DIR[1]).toBeGreaterThan(0);
});

test('gust strength stays within 0..1', () => {
  for (const g of samples(gustAt)) {
    expect(g).toBeGreaterThanOrEqual(0);
    expect(g).toBeLessThanOrEqual(1);
  }
});

test('gusts rise and fall: over two minutes there are calm spells and strong gusts', () => {
  const s = samples(gustAt);
  expect(Math.min(...s)).toBeLessThan(0.3);
  expect(Math.max(...s)).toBeGreaterThan(0.75);
  // and it is never dead calm: the surface always moves a little
  expect(Math.min(...s)).toBeGreaterThan(0.08);
});

test('gusts change smoothly (no jumps between frames) and are deterministic', () => {
  let prev = gustAt(0);
  for (let t = 1 / 60; t < 120; t += 1 / 60) {
    const g = gustAt(t);
    expect(Math.abs(g - prev)).toBeLessThan(0.02);
    prev = g;
  }
  expect(gustAt(12.34)).toBe(gustAt(12.34));
});

test('a gust is not periodic within a short window (no visible loop)', () => {
  const a = samples(gustAt, 0, 10, 0.5);
  const b = samples(gustAt, 10, 20, 0.5);
  const diff = a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
  expect(diff).toBeGreaterThan(0.05);
});

test('windState: reduced motion means no wind at all', () => {
  expect(windState(5, { reduced: true }).strength).toBe(0);
  const w = windState(5);
  expect(w.strength).toBe(1);
  expect(w.dir).toEqual(WIND_DIR);
  expect(w.gust).toBe(gustAt(5));
});
