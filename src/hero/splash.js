/**
 * The impact splash, in units of the emblem's radius on the water (R) and seconds after impact.
 * A crown of droplets thrown up round the rim, a central (Worthington) jet a moment later, and
 * fast low spray. Each droplet flies a ballistic arc and, when it falls back, leaves a small
 * ripple in the height field (WaterRenderer feeds `landings` into the simulation).
 */
export const GRAVITY = 20; // R / s²

export function splashCount(mode, quality = 1) {
  const base = mode === 'lite' ? 120 : 300;
  return Math.max(24, Math.round(base * quality));
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSplash(count, seed = 1) {
  const r = rng(seed);
  const out = [];
  const nJet = Math.max(4, Math.round(count * 0.1));
  const nSpray = Math.max(4, Math.round(count * 0.25));
  const nCrown = count - nJet - nSpray;
  for (let i = 0; i < nCrown; i++) {
    const a = (i / nCrown) * Math.PI * 2 + (r() - 0.5) * 0.25;
    const rim = 0.75 + r() * 0.25;
    const h = 0.6 + r() * 1.6;
    out.push({ kind: 'crown', x: Math.cos(a) * rim, z: Math.sin(a) * rim, vx: Math.cos(a) * (0.5 + r() * 1.3), vz: Math.sin(a) * (0.5 + r() * 1.3), vy: 3.2 + r() * 3.2, t0: r() * 0.06, r: 0.012 + r() * 0.022, h });
  }
  for (let i = 0; i < nJet; i++) {
    const a = r() * Math.PI * 2;
    const s = r() * 0.25;
    out.push({ kind: 'jet', x: 0, z: 0, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 5.0 + r() * 3.0, t0: 0.16 + i * 0.012, r: 0.025 + r() * 0.03 });
  }
  for (let i = 0; i < nSpray; i++) {
    const a = r() * Math.PI * 2;
    const s = 1.8 + r() * 2.4;
    out.push({ kind: 'spray', x: Math.cos(a) * 0.6, z: Math.sin(a) * 0.6, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 1.6 + r() * 3.0, t0: r() * 0.04, r: 0.007 + r() * 0.012 });
  }
  return out;
}

/** Where a droplet is at time t (R units; y = height above the water). */
export function splashState(p, t) {
  const tau = t - p.t0;
  if (tau < 0) return { x: p.x, y: 0, z: p.z, active: false, landed: false };
  const landT = (2 * p.vy) / GRAVITY;
  if (tau > landT) return { x: p.x + p.vx * landT, y: 0, z: p.z + p.vz * landT, active: false, landed: true };
  return { x: p.x + p.vx * tau, y: p.vy * tau - 0.5 * GRAVITY * tau * tau, z: p.z + p.vz * tau, vy: p.vy - GRAVITY * tau, active: true, landed: false };
}

/** Droplets that fell back into the water during (t0, t1]. */
export function landings(ps, t0, t1) {
  const out = [];
  for (const p of ps) {
    const land = p.t0 + (2 * p.vy) / GRAVITY;
    if (land > t0 && land <= t1) {
      const s = splashState(p, land + 1e-6);
      out.push({ x: s.x, z: s.z, r: p.r });
    }
  }
  return out;
}
