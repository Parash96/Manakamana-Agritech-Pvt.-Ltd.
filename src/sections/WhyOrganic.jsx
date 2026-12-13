import { Check, X } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import BeforeAfter from './BeforeAfter.jsx';
import GrassEdge from '../components/GrassEdge.jsx';

/** Three field furrows that plough themselves across under the heading (SVG line drawing). */
function Furrows() {
  return (
    <svg data-inview className="furrows mt-8 h-10 w-full max-w-xl" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path pathLength="1" d="M0 8 C 100 2, 200 14, 300 8 S 500 2, 600 8" />
      <path pathLength="1" d="M0 20 C 110 14, 190 26, 300 20 S 490 14, 600 20" />
      <path pathLength="1" d="M0 32 C 90 26, 210 38, 300 32 S 510 26, 600 32" />
    </svg>
  );
}

export default function WhyOrganic() {
  const { t } = useLang();
  const w = site.whyOrganic;
  return (
    <section id="why-organic" data-live aria-labelledby="why-title" className="field-light field-leaf relative overflow-hidden bg-surface py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="why-title" eyebrow={t(w.eyebrow)} title={t(w.heading)} />
        <Furrows />
        <div className="mt-12 hidden overflow-hidden rounded-[var(--radius-card)] ring-1 ring-line md:block">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{t(w.heading)}</caption>
            <thead>
              <tr className="bg-primary text-ground">
                <th scope="col" className="px-6 py-5 font-semibold">{t(w.columns.aspect)}</th>
                <th scope="col" className="px-6 py-5 font-semibold">{t(w.columns.organic)}</th>
                <th scope="col" className="px-6 py-5 font-semibold text-ground/80">{t(w.columns.chemical)}</th>
              </tr>
            </thead>
            <tbody>
              {w.rows.map((r, i) => (
                <tr key={r.aspect.en} data-inview style={{ '--i': i }} className="why-row border-t border-line bg-white/60">
                  <th scope="row" className="px-6 py-5 font-semibold text-primary">{t(r.aspect)}</th>
                  <td className="px-6 py-5">
                    <span className="flex items-start gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-leaf" aria-hidden="true" />{t(r.organic)}</span>
                  </td>
                  <td className="px-6 py-5 text-muted">
                    <span className="flex items-start gap-2"><X className="mt-0.5 h-5 w-5 shrink-0 text-soil" aria-hidden="true" />{t(r.chemical)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Phones: one card per row instead of a wide table */}
        <ul className="mt-10 space-y-3 md:hidden">
          {w.rows.map((r, i) => (
            <li key={r.aspect.en} data-inview style={{ '--i': i }} className="why-row rounded-2xl bg-white/70 p-5 ring-1 ring-line">
              <p className="font-semibold text-primary">{t(r.aspect)}</p>
              <p className="mt-2 flex items-start gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-leaf" aria-hidden="true" />{t(r.organic)}</p>
              <p className="mt-1 flex items-start gap-2 text-muted"><X className="mt-0.5 h-5 w-5 shrink-0 text-soil" aria-hidden="true" />{t(r.chemical)}</p>
            </li>
          ))}
        </ul>
        <BeforeAfter />
      </div>
      <GrassEdge seed={11} />
    </section>
  );
}
