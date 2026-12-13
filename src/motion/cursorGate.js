/** Native cursor here: form fields and iframes (the map), whose pointer events never reach us. */
export const NATIVE = "input:not([type='range']), textarea, select, iframe, [contenteditable='true'], [contenteditable='']";
export const INTERACTIVE = "a[href], button, [role='button'], label, summary, [tabindex]:not([tabindex='-1'])";

function mq(q) {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(q).matches;
}

export function motionEnv() {
  return { reduced: typeof window === 'undefined' || typeof window.matchMedia !== 'function' ? true : mq('(prefers-reduced-motion: reduce)'), fine: mq('(pointer: fine)') };
}

/** The seed cursor: mouse/trackpad only, never on touch, never under reduced motion. */
export function cursorAllowed(env = motionEnv()) {
  return !!env.fine && !env.reduced;
}

/** The background layer: off under reduced motion. */
export function ambientAllowed(env = motionEnv()) {
  return !env.reduced;
}

/** Cursor state for the element under the pointer: native | drag | hover | idle. */
export function cursorStateFor(el) {
  if (!el || typeof el.closest !== 'function') return 'idle';
  if (el.closest(NATIVE)) return 'native';
  const tagged = el.closest('[data-cursor]');
  const inter = el.closest(INTERACTIVE);
  // A link or button inside a tagged area (a ring card's button) still sprouts.
  if (inter && (!tagged || tagged.contains(inter) && tagged !== inter)) return 'hover';
  if (tagged) return tagged.getAttribute('data-cursor') || 'hover';
  return 'idle';
}
