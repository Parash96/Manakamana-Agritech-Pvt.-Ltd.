/**
 * Decide which hero to show.
 *  'static' — no animation: reduced motion requested, WebGL unavailable, or
 *              WebGL only in software (no GPU): drawing water on the CPU would
 *              freeze the page.
 *  'lite'   — phones: shorter pin, fewer particles, no blur pass.
 *  'full'   — everything else.
 */
export function heroMode({ reducedMotion, webgl, softwareGL = false, isMobile, deepLinked = false }) {
  // deepLinked: arrived at /#contact or with a restored scroll position. Pinning now would
  // insert the intro's scroll distance above the visitor and land them screens off target.
  if (reducedMotion || !webgl || softwareGL || deepLinked) return 'static';
  return isMobile ? 'lite' : 'full';
}

/** True for CPU-only WebGL implementations (SwiftShader, llvmpipe, Microsoft Basic Render). */
export function isSoftwareRenderer(renderer) {
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer || '');
}

/**
 * Chrome and Safari mask RENDERER as a generic string ("WebKit WebGL"), so only then ask the
 * (deprecated in Firefox) WEBGL_debug_renderer_info extension for the real name.
 */
export function glIsSoftware(gl) {
  const renderer = String(gl.getParameter(gl.RENDERER) ?? '');
  if (renderer && !/^(webkit webgl|mozilla|generic)/i.test(renderer)) return isSoftwareRenderer(renderer);
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return isSoftwareRenderer(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : renderer);
}

/** Read the real capabilities in a browser (safe on the server: returns static). */
export function detectHeroMode() {
  if (typeof window === 'undefined') return 'static';
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let webgl = false;
  let softwareGL = false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl');
    webgl = !!gl;
    if (gl) {
      softwareGL = glIsSoftware(gl);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webgl = false;
  }
  const isMobile = window.matchMedia?.('(max-width: 767px), (pointer: coarse)').matches ?? false;
  const deepLinked = window.location.hash.length > 1 || window.scrollY > 0;
  return heroMode({ reducedMotion, webgl, softwareGL, isMobile, deepLinked });
}
