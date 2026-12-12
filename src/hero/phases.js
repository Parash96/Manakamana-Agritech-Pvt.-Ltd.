/**
 * Maps the intro's scroll progress (0 → 1) to the progress of each phase
 * (each 0 → 1). Boundaries follow the spec §6.3 table:
 *   fall 0–.12 · splash .12–.22 · sink .22–.50 · dissolve .50–.75 · soil .75–1
 * The headline fades in over the last fifth (.80–1).
 */
export const PHASE_BOUNDS = [0, 0.12, 0.22, 0.5, 0.75, 1];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const span = (p, a, b) => clamp01((p - a) / (b - a));

export function phaseAt(progress) {
  const p = clamp01(Number.isFinite(progress) ? progress : 0);
  const [b0, b1, b2, b3, b4, b5] = PHASE_BOUNDS;
  return {
    fall: span(p, b0, b1),
    splash: span(p, b1, b2),
    sink: span(p, b2, b3),
    dissolve: span(p, b3, b4),
    soil: span(p, b4, b5),
    headline: span(p, 0.8, 1),
  };
}
