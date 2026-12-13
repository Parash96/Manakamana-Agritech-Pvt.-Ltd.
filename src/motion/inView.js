import { prefersReducedMotion } from './prefersReducedMotion.js';

/**
 * One shared observer pair for the CSS-driven motion (index.css, "Image motion" and "Section
 * motion"):
 *  - [data-inview]: gets .is-in once, when it first scrolls into view (image clip reveals,
 *    sprouting stats, line drawings). Anything already on screen at start gets it at once, so
 *    nothing visible ever blinks out.
 *  - [data-live]: .is-live while on screen, so looping background motion runs only where seen.
 * html.motion-ready arms the hidden start states; under reduced motion nothing is armed.
 */
export function initInView(root = document) {
  if (typeof window === 'undefined' || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return () => {};
  const html = document.documentElement;
  const vh = window.innerHeight;
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        seen.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  const live = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('is-live', e.isIntersecting);
  }, { rootMargin: '10% 0px' });

  const watch = () => {
    root.querySelectorAll('[data-inview]:not(.is-in):not([data-inview-watched])').forEach((el) => {
      el.setAttribute('data-inview-watched', '');
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) el.classList.add('is-in');
      else seen.observe(el);
    });
    root.querySelectorAll('[data-live]:not([data-live-watched])').forEach((el) => {
      el.setAttribute('data-live-watched', '');
      live.observe(el);
    });
  };
  watch();
  html.classList.add('motion-ready');
  // late content (lazy panels, the gallery after a language switch) is picked up too
  const mo = new MutationObserver(() => watch());
  mo.observe(root.body ?? root, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    seen.disconnect();
    live.disconnect();
    html.classList.remove('motion-ready');
  };
}
