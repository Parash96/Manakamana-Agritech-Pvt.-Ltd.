/**
 * The wind that moves the hero water (and, matching it, the site's pollen and grass).
 * One direction for the whole site; its strength rises and falls in gusts.
 *
 * WIND_DIR is on the water plane (x: screen right, z: away from the viewer).
 */
const raw = [0.94, 0.34];
const len = Math.hypot(raw[0], raw[1]);
export const WIND_DIR = [raw[0] / len, raw[1] / len];

const smooth = (x) => x * x * (3 - 2 * x);

/**
 * Gust strength (0..1) at time t (seconds). A slow swell from incommensurate sines, plus gust
 * pulses that build over a couple of seconds and die away, so the pattern never visibly loops.
 */
export function gustAt(t) {
  const swell = 0.36 + 0.14 * Math.sin(t * 0.21 + 0.6) + 0.1 * Math.sin(t * 0.57 + 2.1) + 0.05 * Math.sin(t * 1.31);
  // pulses: a raised sine whose period wanders, sharpened so gusts are short and calms long
  const phase = t * 0.42 + 1.4 * Math.sin(t * 0.11) + 0.7 * Math.sin(t * 0.29 + 1.3);
  const p = Math.max(0, Math.sin(phase));
  const pulse = smooth(p) ** 2 * (0.32 + 0.12 * Math.sin(t * 0.17 + 0.4));
  return Math.min(1, Math.max(0, swell + pulse));
}

/** What the renderers need each frame. Reduced motion: no wind. */
export function windState(t, { reduced = false } = {}) {
  return { dir: WIND_DIR, gust: gustAt(t), strength: reduced ? 0 : 1 };
}
