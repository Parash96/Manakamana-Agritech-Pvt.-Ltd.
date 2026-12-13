/**
 * Pure parts of the site-wide agricultural background (Ambient.jsx): how many particles a screen
 * gets, how each is spawned, and how the pointer nudges them. Adapted from the Flora Farm petals:
 * here the layer carries seeds, pollen, small leaves and soil specks.
 *
 * Levels: "text" (text-heavy sections: sparsest, faintest), "page" (other sections), "hero"
 * (the first screen), "rich" (the product ring).
 */
const DENSITY = {
  text: { perMpx: 7, min: 4, max: 12 },
  page: { perMpx: 14, min: 7, max: 24 },
  hero: { perMpx: 26, min: 12, max: 42 },
  rich: { perMpx: 40, min: 16, max: 60 },
};

export const MAX_DPR = 1.5;

export function canvasDpr(dpr) {
  const d = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  return Math.min(d, MAX_DPR);
}

export function lowPower(d) {
  return (d.cores !== undefined && d.cores > 0 && d.cores <= 4) || (d.memory !== undefined && d.memory <= 4);
}

export function particleCount(level, d) {
  const { perMpx, min, max } = DENSITY[level] ?? DENSITY.page;
  const mpx = (Math.max(0, d.width) * Math.max(0, d.height)) / 1e6;
  let n = mpx * perMpx;
  if (lowPower(d)) n *= 0.55;
  if (d.coarse) n *= 0.75;
  const floor = lowPower(d) || d.coarse ? Math.ceil(min * 0.6) : min;
  return Math.round(Math.min(max, Math.max(floor, n)));
}

/** Which level a section asks for while it fills the screen. */
const SECTION_LEVEL = { home: 'hero', products: 'rich', contact: 'text', 'why-organic': 'text', about: 'text', features: 'page' };
export function levelForSection(id) {
  return SECTION_LEVEL[id] ?? 'page';
}

/** Colour tones per kind; the near-cream ones are kept off text sections. */
export const TONES = { seed: 3, pollen: 2, leaf: 3, speck: 2 };
export const LIGHT_TONES = { seed: [], pollen: [1], leaf: [], speck: [] };
export const ALPHA_CAP = { text: 0.32, page: 0.42 };

export function fitToLevel(p, level, rand) {
  const cap = ALPHA_CAP[level];
  if (cap === undefined) return p;
  const light = LIGHT_TONES[p.kind];
  if (light.includes(p.tone)) {
    const ok = Array.from({ length: TONES[p.kind] }, (_, i) => i).filter((i) => !light.includes(i));
    p.tone = ok[Math.floor(rand() * ok.length)] ?? 0;
  }
  p.alpha = Math.min(p.alpha, cap);
  return p;
}

/**
 * A new particle. `initial` scatters it over the screen; otherwise it enters from the left/top edge
 * (a light breeze carries everything slowly left to right and down).
 */
export function spawnParticle(rand, w, h, initial, level = 'page') {
  const r = rand();
  const kind = r < 0.32 ? 'seed' : r < 0.62 ? 'pollen' : r < 0.82 ? 'leaf' : 'speck';
  const depth = 0.35 + rand() * 0.65;
  const base = kind === 'pollen' ? 2 + rand() * 2.5 : kind === 'speck' ? 1.5 + rand() * 2 : kind === 'leaf' ? 11 + rand() * 8 : 7 + rand() * 5;
  const size = base * (0.6 + depth * 0.5);
  const fall = kind === 'pollen' ? 3 + rand() * 6 : kind === 'speck' ? 10 + rand() * 12 : 9 + rand() * 14;
  const fromLeft = !initial && rand() < 0.5;
  const p = {
    kind,
    tone: Math.floor(rand() * TONES[kind]),
    x: initial ? rand() * w : fromLeft ? -size * 3 : rand() * w,
    y: initial ? rand() * h : fromLeft ? rand() * h * 0.7 : -size * 2 - rand() * h * 0.2,
    size,
    depth,
    vy: fall * (0.5 + depth * 0.6),
    vx: (kind === 'pollen' ? 4 : 8) + rand() * 10,
    sway: kind === 'pollen' ? 5 + rand() * 8 : 8 + rand() * 16,
    swayFreq: 0.12 + rand() * 0.3,
    phase: rand() * Math.PI * 2,
    rot: rand() * Math.PI * 2,
    spin: (rand() - 0.5) * (kind === 'leaf' ? 1.2 : 2.4),
    flip: 0.15 + rand() * 0.45,
    alpha: (kind === 'pollen' ? 0.4 + rand() * 0.4 : 0.35 + rand() * 0.35) * (0.55 + depth * 0.45),
    px: 0,
    py: 0,
  };
  return fitToLevel(p, level, rand);
}

export function repel(x, y, mx, my, radius = 120, strength = 200) {
  const dx = x - mx;
  const dy = y - my;
  const dist = Math.hypot(dx, dy);
  if (dist >= radius || dist === 0) return { dx: 0, dy: 0 };
  const f = (1 - dist / radius) ** 2 * strength;
  return { dx: (dx / dist) * f, dy: (dy / dist) * f };
}

export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
