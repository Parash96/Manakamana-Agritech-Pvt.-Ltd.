import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../motion/prefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

function Leaf() {
  return (
    <svg className="marquee-leaf" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 20 C 4 10, 10 4, 20 4 C 20 14, 14 20, 4 20 Z M4 20 L 14 10" />
    </svg>
  );
}

/**
 * A band of crop names drifting sideways (decorative, aria-hidden; the crops are listed in each
 * product's details). It drifts slowly with the wind and speeds up with the scroll, turning with
 * the scroll direction; it rests off screen and under reduced motion.
 */
export default function Marquee({ items }) {
  const track = useRef(null);
  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return undefined;
    const tween = gsap.to(el, { xPercent: -50, ease: 'none', duration: 46, repeat: -1 });
    let dir = 1;
    const st = ScrollTrigger.create({
      trigger: el.parentElement,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
      onUpdate: (self) => {
        dir = self.direction;
        const boost = Math.min(5, Math.abs(self.getVelocity()) / 300);
        gsap.to(tween, { timeScale: dir * (1 + boost), duration: 0.4, overwrite: true });
        gsap.to(tween, { timeScale: dir, duration: 1.4, delay: 0.4, overwrite: false });
      },
    });
    tween.pause();
    return () => {
      st.kill();
      tween.kill();
      gsap.set(el, { clearProps: 'transform' });
    };
  }, []);
  const row = (copy) => items.map((name, i) => (
    <li key={`${copy}-${i}`} className={`marquee-item ${i % 2 ? 'is-alt' : ''}`}>
      {name}
      <Leaf />
    </li>
  ));
  return (
    <div className="marquee" aria-hidden="true">
      <ul ref={track} className="marquee-track">
        {row('a')}
        {row('b')}
      </ul>
    </div>
  );
}
