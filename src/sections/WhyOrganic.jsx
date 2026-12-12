import { Check, X } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import BeforeAfter from './BeforeAfter.jsx';

export default function WhyOrganic() {
  const { t } = useLang();
  const w = site.whyOrganic;
  return (
    <section id="why-organic" aria-labelledby="why-title" className="bg-surface py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="why-title" eyebrow={t(w.eyebrow)} title={t(w.heading)} />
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
              {w.rows.map((r) => (
                <tr key={r.aspect.en} className="border-t border-line bg-white/60">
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
          {w.rows.map((r) => (
            <li key={r.aspect.en} className="rounded-2xl bg-white/70 p-5 ring-1 ring-line">
              <p className="font-semibold text-primary">{t(r.aspect)}</p>
              <p className="mt-2 flex items-start gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-leaf" aria-hidden="true" />{t(r.organic)}</p>
              <p className="mt-1 flex items-start gap-2 text-muted"><X className="mt-0.5 h-5 w-5 shrink-0 text-soil" aria-hidden="true" />{t(r.chemical)}</p>
            </li>
          ))}
        </ul>
        <BeforeAfter />
      </div>
    </section>
  );
}
