import { CheckCircle2 } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';
import { useSolutionStory } from '../motion/sectionMotion.js';

export default function Solution() {
  const { t } = useLang();
  const s = site.solution;
  const frame = useParallax(7);
  const story = useSolutionStory();
  return (
    <section id="solution" ref={story} data-live aria-labelledby="solution-title" className="field-light field-leaf relative overflow-hidden bg-primary py-24 text-ground md:py-36">
      <div className="sol-pin wrap grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div ref={frame} data-inview data-live className="img-frame order-2 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] lg:order-1 lg:aspect-[4/5]">
          <Img name="hands-soil" sizes="(min-width: 1024px) 84vw, 113vw" className="kb h-full w-full object-cover" />
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeading id="solution-title" eyebrow={t(s.eyebrow)} title={t(s.heading)} light />
          <p className="mt-7 text-lg leading-relaxed text-ground">{t(s.body)}</p>
          <ul className="mt-8 space-y-3">
            {s.points.map((pt, i) => (
              <li key={i} data-inview style={{ '--i': i }} className="sol-point flex items-center gap-3 text-lg">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-leaf" aria-hidden="true" />
                {t(pt)}
              </li>
            ))}
          </ul>
          <p className="sol-slogan relative mt-10 pl-5 font-display text-xl leading-snug font-semibold text-leaf-light" lang="ne">
            <span aria-hidden="true" className="sol-slogan-bar absolute inset-y-0 left-0 w-1 rounded-full bg-leaf" />
            “{s.slogan.ne}”
          </p>
        </div>
      </div>
    </section>
  );
}
