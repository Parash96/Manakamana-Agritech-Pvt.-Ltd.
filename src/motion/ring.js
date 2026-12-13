/**
 * Pure maths for the product ring (ProductRing; adapted from the Flora Farm CategoryRing). The ring holds `n` cards spaced evenly
 * around a vertical axis. Each wheel/swipe gesture turns it one card (ringGesture.ts); a position
 * pos (0..n-1) or a progress (0..1, the first to the last card) says which card is in front.
 */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Scroll progress (0..1, clamped) → ring position and the active card. */
export function ringState(progress, n) {
  if (n <= 1) return { pos: 0, active: 0 };
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const pos = p * (n - 1);
  return { pos, active: clamp(Math.round(pos), 0, n - 1) };
}

/** The progress (0..1) that brings card `index` to the front. */
export function progressForIndex(index, n) {
  if (n <= 1) return 0;
  return clamp(index, 0, n - 1) / (n - 1);
}

/** Degrees between neighbouring cards. */
export function stepAngle(n) {
  return n > 0 ? 360 / n : 0;
}

/**
 * Pose of card `index` when the ring is at position `pos`. `step` (degrees between cards) defaults to an
 * even spread; a small ring passes a narrower one so the side cards still face the viewer.
 * Returns { angle, facing (1 front .. -1 back), opacity, shade (dark veil 0..0.8), z }.
 */
export function cardPose(index, pos, n, step = stepAngle(n)) {
  let angle = (index - pos) * step;
  angle = ((((angle + 180) % 360) + 360) % 360) - 180; // wrap to [-180, 180)
  if (angle === -180) angle = 180;
  const facing = Math.cos((angle * Math.PI) / 180);
  // Fully visible within ±0.5 step, fading to nothing once the card turns past ~110°.
  const opacity = clamp((facing + 0.35) / 0.65, 0, 1);
  const shade = clamp((1 - facing) * 0.75, 0, 0.8);
  const z = Math.round((facing + 1) * 50);
  return { angle, facing, opacity, shade, z };
}

/** Ease for one ring turn (t: 0..1): a soft start and a long, gentle landing. */
export function easeTurn(t) {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
