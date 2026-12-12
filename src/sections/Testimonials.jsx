import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

/**
 * Farmer quotes slider. Hidden until real quotes exist (site.testimonials.show).
 * Never fill this with invented quotes.
 */
export default function Testimonials() {
  const { t } = useLang();
  const tm = site.testimonials;
  const track = useRef(null);
  if (!tm.show || tm.items.length === 0) return null;
  const scroll = (dir) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="py-24 md:py-36">
      <div className="wrap">
        <div className="flex items-end justify-between gap-6">
          <SectionHeading id="testimonials-title" eyebrow={t(tm.eyebrow)} title={t(tm.heading)} />
          <div className="hidden gap-2 md:flex">
            <button type="button" onClick={() => scroll(-1)} className="grid h-12 w-12 place-items-center rounded-full ring-1 ring-line hover:bg-surface" aria-label={t(site.gallery.prev)}><ChevronLeft /></button>
            <button type="button" onClick={() => scroll(1)} className="grid h-12 w-12 place-items-center rounded-full ring-1 ring-line hover:bg-surface" aria-label={t(site.gallery.next)}><ChevronRight /></button>
          </div>
        </div>
        <ul ref={track} className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
          {tm.items.map((q, i) => (
            <li key={i} className="w-[min(85vw,28rem)] shrink-0 snap-start rounded-[var(--radius-card)] bg-surface p-8 ring-1 ring-line">
              <Quote className="h-8 w-8 text-leaf" aria-hidden="true" />
              <blockquote className="mt-4 text-lg">{t(q.quote)}</blockquote>
              <p className="mt-6 font-semibold text-primary">{q.name}</p>
              <p className="text-sm text-muted">{t(q.place)} · {t(q.crop)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
