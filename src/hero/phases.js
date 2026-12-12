/**
 * The intro's timeline. One touchpad stroke plays it on its own clock
 * (introPlayer.js); progress 0 → 1 runs linearly in time over INTRO_MS.
 *
 *   logo     fall → splash → sink → dissolve      3150 ms  (same pacing as before)
 *   soil     the water turns to soil               1050 ms ┐ start together
 *   roots    roots grow (half the old speed)        2100 ms ┘
 *   headline "Nourish the Soil. Naturally." fades   840 ms  (after the roots are grown)
 *
 * Lite mode plays the same timeline a little faster (Hero scales the duration).
 */
export const TIMELINE = { logo: 3150, soil: 1050, roots: 2100, headline: 840 };
export const INTRO_MS = TIMELINE.logo + TIMELINE.roots + TIMELINE.headline;

// The logo's own sub-phases, as fractions of the logo segment (the original spec table
// had fall .12, splash .22, sink .5, dissolve .75 of a 0–.75 range).
const LOGO_SPLITS = [0, 0.12 / 0.75, 0.22 / 0.75, 0.5 / 0.75, 1];

const L = TIMELINE.logo / INTRO_MS;
/** Boundaries of fall, splash, sink, dissolve in overall progress (the last one is where the logo is gone). */
export const PHASE_BOUNDS = LOGO_SPLITS.map((f) => f * L);

const ROOTS_END = (TIMELINE.logo + TIMELINE.roots) / INTRO_MS;
const SOIL_END = (TIMELINE.logo + TIMELINE.soil) / INTRO_MS;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const span = (p, a, b) => clamp01((p - a) / (b - a));

export function phaseAt(progress) {
  const p = clamp01(Number.isFinite(progress) ? progress : 0);
  const [b0, b1, b2, b3, b4] = PHASE_BOUNDS;
  return {
    fall: span(p, b0, b1),
    splash: span(p, b1, b2),
    sink: span(p, b2, b3),
    dissolve: span(p, b3, b4),
    soil: span(p, b4, SOIL_END),
    roots: span(p, b4, ROOTS_END),
    headline: span(p, ROOTS_END, 1),
  };
}
