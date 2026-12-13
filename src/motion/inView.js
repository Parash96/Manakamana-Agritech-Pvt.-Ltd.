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

  const watched = new WeakSet();
  const liveWatched = new WeakSet();
  const watch = () => {
    root.querySelectorAll('[data-inview]:not(.is-in)').forEach((el) => {
      if (watched.has(el)) return;
      watched.add(el);
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) el.classList.add('is-in');
      else seen.observe(el);
    });
    root.querySelectorAll('[data-live]').forEach((el) => {
      if (liveWatched.has(el)) return;
      liveWatched.add(el);
      live.observe(el);
    });
  };
  watch();
  html.classList.add('motion-ready');
  // late content (lazy panels, the gallery after a language switch) is picked up too
  let queued = 0;
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      watch();
    });
  });
  mo.observe(root.body ?? root, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    cancelAnimationFrame(queued);
    seen.disconnect();
    live.disconnect();
    html.classList.remove('motion-ready');
  };
}
