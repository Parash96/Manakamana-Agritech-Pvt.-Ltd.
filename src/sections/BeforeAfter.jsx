import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveHorizontal } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import Img from '../components/Img.jsx';
import { prefersReducedMotion } from '../motion/prefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/** Drag (or use arrow keys) to compare barren land with a field of growing crops. Sweeps once on first view. */
export default function BeforeAfter() {
  const { t } = useLang();
  const b = site.whyOrganic.beforeAfter;
  const [value, setValue] = useState(50);
  const frameRef = useRef(null);
  const touched = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const o = { v: 50 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: frameRef.current, start: 'top 70%', once: true } });
    tl.to(o, { v: 82, duration: 0.9, ease: 'power2.inOut', onUpdate: () => !touched.current && setValue(Math.round(o.v)) })
      .to(o, { v: 18, duration: 1.2, ease: 'power2.inOut', onUpdate: () => !touched.current && setValue(Math.round(o.v)) })
      .to(o, { v: 50, duration: 0.8, ease: 'power2.out', onUpdate: () => !touched.current && setValue(Math.round(o.v)) });
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  return (
    <figure className="mt-16">
      <label htmlFor="before-after" className="mb-5 block font-display text-2xl font-semibold text-primary">{t(b.heading)}</label>
      <div ref={frameRef} data-cursor="drag" data-inview data-live className="before-after img-frame relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] select-none md:aspect-[16/8]">
        <Img name="barren-land" sizes="(min-width: 1280px) 1200px, 100vw" className="ba-drift absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${value}%)` }}>
          <Img name="fertile-field" sizes="(min-width: 1280px) 1200px, 100vw" className="ba-drift h-full w-full object-cover" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-ground" style={{ left: `${value}%` }} aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ground text-primary shadow-lg">
            <MoveHorizontal className="h-6 w-6" />
          </span>
        </div>
        <span className="absolute bottom-4 left-4 max-w-[45%] rounded-full bg-ink/70 px-4 py-2 text-sm text-ground">{t(b.before)}</span>
        <span className="absolute right-4 bottom-4 max-w-[45%] rounded-full bg-primary/85 px-4 py-2 text-right text-sm text-ground">{t(b.after)}</span>
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => {
            touched.current = true;
            setValue(Number(e.target.value));
          }}
          id="before-after"
          aria-label={t(b.sliderLabel)}
          className="before-after-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </figure>
  );
}
