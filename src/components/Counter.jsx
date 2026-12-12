import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../motion/prefersReducedMotion.js';

/** Counts up once when visible. Renders the final number on the server and under reduced motion. */
export default function Counter({ value, suffix = '', lang = 'en', duration = 1600 }) {
  const fmt = new Intl.NumberFormat(lang === 'ne' ? 'ne-NP' : 'en-US');
  const [n, setN] = useState(value);
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    const el = ref.current;
    let raf;
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return;
      started = true;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    // Start from zero only once we know it will animate into view.
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) setN(0);
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {fmt.format(n)}
      {suffix}
    </span>
  );
}
