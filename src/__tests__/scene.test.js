import { test, expect } from 'vitest';
import { coverRect, sceneLayout, HERO_SCENE } from '../hero/scene.js';

test('cover rect fills the box like CSS object-fit: cover with the object-position', () => {
  const r = coverRect(1440, 900, 2400, 1800, 0.5, 0.4);
  expect(r.dw).toBe(1440);
  expect(r.dh).toBe(1080);
  expect(r.ox).toBe(0);
  expect(r.oy).toBeCloseTo(-72);
  const tall = coverRect(390, 844, 2400, 1800, 0.5, 0.4);
  expect(tall.dh).toBe(844);
  expect(tall.dw).toBeCloseTo(1125.33, 1);
  expect(tall.ox).toBeCloseTo((390 - 1125.33) / 2, 1);
});

test('the impact point is always in the water, between the shoreline and the bottom', () => {
  for (const [w, h] of [[1440, 900], [1440, 700], [390, 844], [1024, 768], [2560, 1080]]) {
    const s = sceneLayout(w, h, w * 0.7);
    expect(s.waterY).toBeGreaterThan(0);
    expect(s.waterY).toBeLessThan(h);
    expect(s.impact.y).toBeGreaterThan(s.waterY + 20);
    expect(s.impact.y).toBeLessThan(h - 20);
    expect(s.horizonY).toBeLessThan(s.waterY);
  }
});

test('the impact point sits under the emblem', () => {
  expect(sceneLayout(1440, 900, 1000).impact.x).toBe(1000);
});

test('scene constants match the hero photograph', () => {
  expect(HERO_SCENE.waterline).toBeGreaterThan(0.5);
  expect(HERO_SCENE.waterline).toBeLessThan(0.75);
});
