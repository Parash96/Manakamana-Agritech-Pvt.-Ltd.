/**
 * Decide which hero to show.
 *  'static' — no animation: reduced motion requested, WebGL unavailable, or
 *              WebGL only in software (no GPU): drawing water on the CPU would
 *              freeze the page.
 *  'lite'   — phones: shorter pin, fewer particles, no blur pass.
 *  'full'   — everything else.
 */
export function heroMode({ reducedMotion, webgl, softwareGL = false, isMobile }) {
  if (reducedMotion || !webgl || softwareGL) return 'static';
  return isMobile ? 'lite' : 'full';
}

/** True for CPU-only WebGL implementations (SwiftShader, llvmpipe, Microsoft Basic Render). */
export function isSoftwareRenderer(renderer) {
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer || '');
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
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      softwareGL = isSoftwareRenderer(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webgl = false;
  }
  const isMobile = window.matchMedia?.('(max-width: 767px), (pointer: coarse)').matches ?? false;
  return heroMode({ reducedMotion, webgl, softwareGL, isMobile });
}
