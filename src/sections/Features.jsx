import { Leaf, Sprout, Microscope, ShieldCheck, MapPin, Recycle } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import GrassEdge from '../components/GrassEdge.jsx';

const ICONS = { Leaf, Sprout, Microscope, ShieldCheck, MapPin, Recycle };

export default function Features() {
  const { t } = useLang();
  return (
    <section id="features" data-live aria-labelledby="features-title" className="field-light field-warm relative overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="features-title" eyebrow={t(site.featuresSection.eyebrow)} title={t(site.featuresSection.heading)} />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {site.features.map((f, i) => {
            const Icon = ICONS[f.icon] ?? Leaf;
            return (
              <li key={f.icon} data-inview style={{ '--i': i }} className="feature-card rounded-[var(--radius-card)] bg-surface p-8 ring-1 ring-line">
                <span className="feature-icon grid h-14 w-14 place-items-center rounded-2xl bg-leaf/20 text-primary" aria-hidden="true">
                  <Icon className="h-7 w-7" />
                </span>
                <h3 className="mt-6 text-2xl font-semibold text-primary">{t(f.title)}</h3>
                <p className="mt-3 text-muted">{t(f.text)}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <GrassEdge seed={3} />
    </section>
  );
}
