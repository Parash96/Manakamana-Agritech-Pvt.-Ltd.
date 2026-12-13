import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './prefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Line-mask reveal for a heading block: each line of the h2 (or words, for a statement) rises out
 * of its own mask once, when the block scrolls into view; the eyebrow and lead follow. The text is
 * whole in the server HTML and under reduced motion; SplitText keeps an aria-label on the heading,
 * re-splits when fonts load or the width changes, and is reverted on unmount.
 */
export function useSplitReveal({ by = 'lines', start = 'top 85%', key } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    const heading = el.matches('h1, h2, h3') ? el : el.querySelector('h2, h3');
    if (!heading) return undefined;
    const extras = [...el.querySelectorAll('[data-split-extra]')];
    let split = null;
    let extraTween = null;
    let dead = false;
    const go = () => {
      if (dead) return;
      try {
        split = SplitText.create(heading, {
          type: by === 'words' ? 'words' : 'lines',
          mask: by === 'words' ? 'words' : 'lines',
          linesClass: 'split-line',
          wordsClass: 'split-word',
          autoSplit: true,
          onSplit(self) {
            return gsap.from(by === 'words' ? self.words : self.lines, {
              yPercent: 115,
              rotate: by === 'words' ? 4 : 0,
              duration: by === 'words' ? 0.9 : 1.1,
              ease: 'power4.out',
              stagger: by === 'words' ? 0.045 : 0.11,
              scrollTrigger: { trigger: el, start, once: true },
            });
          },
        });
        if (extras.length) {
          extraTween = gsap.from(extras, { y: 18, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.15, scrollTrigger: { trigger: el, start, once: true } });
        }
      } catch {
        /* no layout (tests) or an old engine: the heading simply stays as it is */
      }
    };
    if (document.fonts?.ready) document.fonts.ready.then(go);
    else go();
    return () => {
      dead = true;
      extraTween?.scrollTrigger?.kill();
      extraTween?.kill();
      if (extras.length) gsap.set(extras, { clearProps: 'opacity,transform' });
      split?.revert();
    };
  }, [by, start, key]);
  return ref;
}
