import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './prefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Fade/slide-up a section's heading block once, when it scrolls into view.
 * Content is visible in the HTML (prerender, no-JS, reduced motion); the
 * animation only starts it from below when motion is allowed.
 */
export function useReveal({ y = 28, delay = 0 } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    const tween = gsap.from(el, {
      y,
      opacity: 0,
      duration: 0.9,
      delay,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(el, { clearProps: 'opacity,transform' });
    };
  }, [y, delay]);
  return ref;
}
