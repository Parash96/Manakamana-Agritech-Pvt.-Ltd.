import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './prefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/** Gentle parallax for an image inside a clipped frame (images only, never text). */
export function useParallax(amount = 8) {
  const ref = useRef(null);
  useEffect(() => {
    const frame = ref.current;
    const img = frame?.querySelector('img');
    if (!img || prefersReducedMotion()) return undefined;
    gsap.set(img, { scale: 1 + (amount * 2.2) / 100 });
    const tween = gsap.fromTo(img, { yPercent: -amount }, {
      yPercent: amount,
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(img, { clearProps: 'transform' });
    };
  }, [amount]);
  return ref;
}
