import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './prefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Solution: a short pinned story on wide screens. The grid holds still for a little scrolling
 * while the four promises light up one after another, the photo opens out and the slogan's bar
 * grows. Narrow screens and reduced motion skip the pin (the points reveal as they enter).
 */
export function useSolutionStory() {
  const ref = useRef(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || prefersReducedMotion()) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (min-height: 700px)', () => {
      const pin = section.querySelector('.sol-pin');
      const points = section.querySelectorAll('.sol-point');
      const photo = section.querySelector('.img-frame');
      const bar = section.querySelector('.sol-slogan-bar');
      section.classList.add('is-story');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: pin, start: 'center center', end: '+=75%', pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      tl.fromTo(photo, { scale: 0.9 }, { scale: 1, duration: 1.2 }, 0);
      points.forEach((p, i) => {
        tl.fromTo(p, { opacity: 0.55, x: -14 }, { opacity: 1, x: 0, duration: 0.5 }, 0.15 + i * 0.32);
        const icon = p.querySelector('svg');
        if (icon) tl.fromTo(icon, { scale: 0.55, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.4, ease: 'back.out(2)' }, 0.15 + i * 0.32);
      });
      if (bar) tl.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: 0.6, transformOrigin: '50% 0%' }, 0.15 + points.length * 0.32);
      return () => section.classList.remove('is-story');
    });
    return () => mm.revert();
  }, []);
  return ref;
}

/**
 * About: soil to crop. While the section passes, its ground shifts from a warm soil tint to a
 * fresh crop green, and the mission and vision cards from soil brown to leaf green (all colours
 * keep the text above AA).
 */
export function useSoilToCrop() {
  const ref = useRef(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || prefersReducedMotion()) return undefined;
    const cards = section.querySelectorAll('.about-card');
    const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 75%', end: 'bottom 60%', scrub: 0.8 } });
    tl.fromTo(section, { backgroundColor: '#EFE3D2' }, { backgroundColor: '#E5EEDB', ease: 'none' }, 0);
    tl.fromTo(cards, { backgroundColor: '#5A3D26' }, { backgroundColor: '#1E4D2B', ease: 'none', stagger: 0.15 }, 0.2);
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.set([section, ...cards], { clearProps: 'backgroundColor' });
    };
  }, []);
  return ref;
}
