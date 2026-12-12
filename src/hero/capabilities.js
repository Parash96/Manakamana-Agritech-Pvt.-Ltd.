/**
 * Decide which hero to show.
 *  'static' — no animation: reduced motion requested, or WebGL unavailable.
 *  'lite'   — phones: shorter pin, fewer particles, no blur pass.
 *  'full'   — everything else.
 */
export function heroMode({ reducedMotion, webgl, isMobile }) {
  if (reducedMotion || !webgl) return 'static';
  return isMobile ? 'lite' : 'full';
}

/** Read the real capabilities in a browser (safe on the server: returns static). */
export function detectHeroMode() {
  if (typeof window === 'undefined') return 'static';
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let webgl = false;
  try {
    const c = document.createElement('canvas');
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webgl = false;
  }
  const isMobile = window.matchMedia?.('(max-width: 767px), (pointer: coarse)').matches ?? false;
  return heroMode({ reducedMotion, webgl, isMobile });
}
