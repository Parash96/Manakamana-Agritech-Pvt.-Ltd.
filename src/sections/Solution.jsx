import { CheckCircle2 } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';

export default function Solution() {
  const { t } = useLang();
  const s = site.solution;
  const frame = useParallax(7);
  return (
    <section id="solution" aria-labelledby="solution-title" className="bg-primary py-24 text-ground md:py-36">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div ref={frame} className="order-2 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] lg:order-1 lg:aspect-[4/5]">
          <Img name="hands-soil" sizes="(min-width: 1024px) 45vw, 100vw" className="h-full w-full object-cover" />
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeading id="solution-title" eyebrow={t(s.eyebrow)} title={t(s.heading)} light />
          <p className="mt-7 text-lg leading-relaxed text-ground/85">{t(s.body)}</p>
          <ul className="mt-8 space-y-3">
            {s.points.map((pt, i) => (
              <li key={i} className="flex items-center gap-3 text-lg">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-leaf" aria-hidden="true" />
                {t(pt)}
              </li>
            ))}
          </ul>
          <p className="mt-10 border-l-4 border-leaf pl-5 font-display text-xl leading-snug font-semibold text-leaf-light" lang="ne">
            “{s.slogan.ne}”
          </p>
        </div>
      </div>
    </section>
  );
}
