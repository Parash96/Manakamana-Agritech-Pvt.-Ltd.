import { Target, Eye } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import { useParallax } from '../motion/useParallax.js';
import { useSoilToCrop } from '../motion/sectionMotion.js';

export default function About() {
  const { t } = useLang();
  const a = site.about;
  const frame = useParallax(6);
  const shift = useSoilToCrop();
  return (
    <section id="about" ref={shift} data-live aria-labelledby="about-title" className="about-shift field-light field-warm relative overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="about-title" eyebrow={t(a.eyebrow)} title={t(a.heading)} />
        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <p className="text-lg leading-relaxed text-ink">{t(a.story)}</p>
            <h3 className="mt-12 text-2xl font-semibold text-primary">{t(a.siteHeading)}</h3>
            <p className="mt-3 text-lg leading-relaxed text-muted">{t(a.siteText)}</p>
          </div>
          <div ref={frame} data-inview data-live className="img-frame aspect-[5/6] overflow-hidden rounded-[var(--radius-card)]">
            <Img name="site-aerial" sizes="(min-width: 1024px) 40vw, 100vw" className="kb h-full w-full object-cover" />
          </div>
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {[[a.mission, Target], [a.vision, Eye]].map(([item, Icon]) => (
            <div key={item.title.en} className="about-card rounded-[var(--radius-card)] bg-[#5A3D26] p-8 text-ground md:p-10">
              <Icon className="h-8 w-8 text-leaf-light" aria-hidden="true" />
              <h3 className="mt-5 text-3xl font-semibold">{t(item.title)}</h3>
              <p className="mt-3 text-lg text-ground">{t(item.text)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
