import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import Modal from '../components/Modal.jsx';
import Marquee from '../components/Marquee.jsx';

export default function Gallery() {
  const { t } = useLang();
  const g = site.gallery;
  const items = g.items;
  const [index, setIndex] = useState(null);
  const go = (d) => setIndex((i) => (i + d + items.length) % items.length);
  return (
    <section id="gallery" data-live aria-labelledby="gallery-title" className="field-light field-warm relative overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="gallery-title" eyebrow={t(g.eyebrow)} title={t(g.heading)} />
      </div>
      <Marquee items={g.crops.map((c) => t(c))} />
      <div className="wrap">
        <ul className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {items.map((name, i) => (
            <li key={name} className="mb-5 break-inside-avoid">
              <button type="button" onClick={() => setIndex(i)} data-inview style={{ '--i': i % 3 }} className="gallery-item img-frame sheen group relative block w-full overflow-hidden rounded-[var(--radius-card)]">
                <Img name={name} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="gallery-img w-full" />
                <span className="absolute right-3 bottom-3 grid h-10 w-10 place-items-center rounded-full bg-surface/90 text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
                  <Expand className="h-4 w-4" />
                </span>
                <span className="sr-only">{t(g.open)}: {t(site.images[name].alt)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {index !== null && (
        <Modal
          onClose={() => setIndex(null)}
          label={t(g.heading)}
          className="flex h-[100svh] w-full max-w-6xl flex-col items-center justify-center p-4 sm:h-auto"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
          }}
        >
          <Img name={items[index]} sizes="100vw" className="max-h-[80svh] w-auto rounded-2xl object-contain" />
          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full bg-surface text-primary" aria-label={t(g.prev)}><ChevronLeft /></button>
            <span className="min-w-16 text-center text-sm text-ground tabular-nums" aria-live="polite">{index + 1} / {items.length}</span>
            <button type="button" onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full bg-surface text-primary" aria-label={t(g.next)}><ChevronRight /></button>
            <button type="button" onClick={() => setIndex(null)} data-autofocus className="ml-4 grid h-12 w-12 place-items-center rounded-full bg-surface text-primary" aria-label={t(g.close)}><X /></button>
          </div>
        </Modal>
      )}
    </section>
  );
}
