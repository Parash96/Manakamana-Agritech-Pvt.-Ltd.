import { seeded } from './ambientMath.js';

/**
 * Procedural root system for the products section (pure, deterministic for a seed).
 *
 * Primary roots enter from the top edge and grow down and outward with an organic wobble and a
 * pull towards gravity; laterals leave them at an angle, finer roots leave the laterals, and the
 * finest roots carry short root hairs near their tips. Widths taper from base to tip and every
 * child starts thinner than its parent where it leaves it.
 *
 * Timing (0..1 of the growth): each root has a start and an end; a lateral starts only once its
 * parent's tip has passed the branch point, so the tips lead. visibleFraction() eases each root out.
 */
export const ROOT_QUALITY = {
  low: { primaries: 5, maxDepth: 2, maxRoots: 72, maxHairs: 160, maxPoints: 3000 },
  high: { primaries: 7, maxDepth: 3, maxRoots: 150, maxHairs: 420, maxPoints: 7000 },
};

const easeOut = (u) => 1 - (1 - u) ** 2;
const easeOutInv = (f) => 1 - (1 - f) ** (1 / 2);

/** Fraction (0..1) of a root's length visible at growth time t. */
export function visibleFraction(root, t) {
  if (t <= root.start) return 0;
  if (t >= root.end) return 1;
  return easeOut((t - root.start) / (root.end - root.start));
}

/** Growth time at which the tip of `root` reaches point index i. */
export function arrivalTime(root, i) {
  const n = root.points.length - 1;
  const f = n > 0 ? i / n : 1;
  return root.start + (root.end - root.start) * easeOutInv(f);
}

export function growRoots({ seed = 1, width, height, quality = 'high' }) {
  const Q = ROOT_QUALITY[quality] ?? ROOT_QUALITY.high;
  const rand = seeded(seed);
  const between = (a, b) => a + rand() * (b - a);
  const scale = Math.min(1.25, Math.max(0.55, Math.sqrt(width * height) / 1100));
  const step = Math.max(6, height / 70);
  const roots = [];
  const hairs = [];
  let points = 0;

  // Walk one root from (x, y) with a heading; returns its points and widths.
  const walk = (x, y, angle, length, w0, depth) => {
    const pts = [[x, y]];
    const widths = [w0];
    const n = Math.max(3, Math.round(length / step));
    let a = angle;
    let drift = 0;
    const wobble = depth === 0 ? 0.16 : 0.24;
    const gravity = depth === 0 ? 0.07 : 0.035;
    for (let i = 1; i <= n; i++) {
      drift = drift * 0.7 + (rand() - 0.5) * wobble;
      a += drift;
      a += (Math.PI / 2 - a) * gravity; // gravitropism: bend back towards straight down
      const s = step * (0.85 + rand() * 0.3);
      x += Math.cos(a) * s;
      y += Math.sin(a) * s;
      // stay in the section: steer back from the side edges and the bottom
      if (x < width * 0.02) a += (0 - Math.cos(a)) * 0.25;
      if (x > width * 0.98) a += Math.cos(a) * 0.25;
      x = Math.min(width * 1.04, Math.max(-width * 0.04, x));
      y = Math.min(height * 1.02, Math.max(0, y));
      pts.push([x, y]);
      const u = i / n;
      widths.push(w0 * (1 - 0.82 * u ** 0.9));
    }
    return { points: pts, widths };
  };

  const add = (root) => {
    if (roots.length >= Q.maxRoots || points + root.points.length > Q.maxPoints) return false;
    root.id = roots.length;
    roots.push(root);
    points += root.points.length;
    return true;
  };

  // Primaries spread across the width, leaning outward from the middle.
  const queue = [];
  for (let k = 0; k < Q.primaries; k++) {
    const x0 = width * ((k + 0.5) / Q.primaries) + between(-0.35, 0.35) * (width / Q.primaries);
    const out = (x0 - width / 2) / (width / 2);
    const angle = Math.PI / 2 - out * 0.45 + between(-0.12, 0.12);
    const length = height * between(0.6, 0.98);
    const w0 = between(3.2, 4.6) * scale;
    const start = between(0, 0.1);
    const root = { parent: null, branchAt: 0, depth: 0, ...walk(x0, 0, angle, length, w0, 0), start, end: Math.min(1, start + between(0.7, 0.82)) };
    if (add(root)) queue.push(root);
  }

  // Breadth first, so the coarse structure is never cut by the budget before the fine one.
  while (queue.length) {
    const parent = queue.shift();
    if (parent.depth >= Q.maxDepth) continue;
    const n = parent.points.length;
    const gap = parent.depth === 0 ? 3 : 2;
    let side = rand() < 0.5 ? -1 : 1;
    for (let i = 2; i < n - 2; i += gap + Math.floor(rand() * 2)) {
      if (rand() > (parent.depth === 0 ? 0.8 : 0.62)) continue;
      const [px, py] = parent.points[i];
      const [qx, qy] = parent.points[i + 1];
      const heading = Math.atan2(qy - py, qx - px);
      side = -side;
      const angle = heading + side * between(0.55, 1.15);
      const rest = 1 - i / n;
      const length = (parent.points.length * step) * between(0.22, 0.45) * (0.45 + 0.55 * rest);
      const w0 = parent.widths[i] * between(0.42, 0.62);
      const start = arrivalTime(parent, i) + between(0.01, 0.05);
      if (start > 0.92 || length < step * 2) continue;
      const end = Math.min(1, start + between(0.25, 0.4) * (parent.depth === 0 ? 1.2 : 0.9));
      const child = { parent: parent.id, branchAt: i, depth: parent.depth + 1, ...walk(px, py, angle, length, w0, parent.depth + 1), start, end };
      if (!add(child)) {
        queue.length = 0;
        break;
      }
      queue.push(child);
    }
  }

  // Root hairs: short fine strokes along the last part of the finer roots.
  for (const r of roots) {
    if (r.depth < 1 || hairs.length >= Q.maxHairs) continue;
    const n = r.points.length;
    for (let i = Math.max(1, Math.floor(n * 0.45)); i < n - 1 && hairs.length < Q.maxHairs; i++) {
      if (rand() > 0.7) continue;
      const [x, y] = r.points[i];
      const [qx, qy] = r.points[i + 1];
      const heading = Math.atan2(qy - y, qx - x);
      const side = rand() < 0.5 ? -1 : 1;
      // fine hairs lean forward, towards the tip, like the fuzz behind a growing root tip
      hairs.push({ root: r.id, at: i, x, y, angle: heading + side * between(0.45, 0.95), len: between(2, 6), w: between(0.3, 0.55), t: arrivalTime(r, i) + 0.02 });
    }
  }

  return { roots, hairs };
}
