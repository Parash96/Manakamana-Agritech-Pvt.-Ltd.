import { test, expect } from 'vitest';
import { createTrail, TRAIL } from '../motion/cursorTrail.js';
import { seeded } from '../motion/ambientMath.js';

const trail = (o = {}) => createTrail({ rand: seeded(1), ...o });

test('emits particles only while the pointer moves', () => {
  const tr = trail();
  tr.move(100, 100, 0);
  expect(tr.particles).toHaveLength(0); // first position: nothing to trail yet
  tr.move(100, 100, 16);
  expect(tr.particles).toHaveLength(0); // no movement, no particles
  tr.move(130, 110, 32);
  expect(tr.particles.length).toBeGreaterThan(0);
  const n = tr.particles.length;
  tr.move(130, 110, 48);
  tr.step(48);
  expect(tr.particles.length).toBe(n);
});

test('faster movement emits more and bigger particles', () => {
  // the same 160 ms of movement, slow and fast
  const slow = trail();
  const fast = trail();
  for (let i = 0; i <= 10; i++) {
    slow.move(i * 4, 0, i * 16);
    fast.move(i * 30, 0, i * 16);
  }
  expect(slow.particles.length).toBeGreaterThan(0);
  expect(fast.particles.length).toBeGreaterThan(slow.particles.length);
  const avg = (a) => a.reduce((s, p) => s + p.size, 0) / a.length;
  expect(avg(fast.particles)).toBeGreaterThan(avg(slow.particles));
});

test('the number of live particles is capped', () => {
  const tr = trail({ max: 40 });
  tr.move(0, 0, 0);
  for (let i = 1; i < 200; i++) tr.move(i * 50, (i % 2) * 50, i * 4);
  expect(tr.particles.length).toBeLessThanOrEqual(40);
  for (let i = 0; i < 20; i++) tr.burst(10, 10, 900);
  expect(tr.particles.length).toBeLessThanOrEqual(40);
});

test('every particle drifts, fades and is gone within about a second', () => {
  const tr = trail();
  tr.move(0, 0, 0);
  tr.move(40, 0, 16);
  for (const p of tr.particles) {
    expect(p.life).toBeGreaterThanOrEqual(TRAIL.minLife);
    expect(p.life).toBeLessThanOrEqual(TRAIL.maxLife);
  }
  expect(TRAIL.minLife).toBeGreaterThanOrEqual(600);
  expect(TRAIL.maxLife).toBeLessThanOrEqual(1000);
  const p0 = { ...tr.particles[0] };
  tr.step(300);
  const p = tr.particles.find((q) => q.id === p0.id);
  expect(p.alpha).toBeLessThan(1);
  expect(p.x !== p0.x || p.y !== p0.y).toBe(true);
  tr.step(16 + TRAIL.maxLife + 1);
  expect(tr.particles).toHaveLength(0);
});

test('a click sends out a burst of particles round the hotspot', () => {
  const tr = trail();
  tr.burst(200, 300, 0);
  expect(tr.particles.length).toBeGreaterThanOrEqual(TRAIL.burst);
  const dirs = new Set(tr.particles.map((p) => Math.sign(p.vx)));
  expect(dirs.size).toBeGreaterThan(1);
  for (const p of tr.particles) expect(Math.hypot(p.x - 200, p.y - 300)).toBeLessThan(6);
});

test('a long jump (pointer re-enters) does not spray a line of particles', () => {
  const tr = trail();
  tr.move(0, 0, 0);
  tr.move(900, 700, 16);
  expect(tr.particles.length).toBeLessThanOrEqual(TRAIL.maxPerMove);
});
