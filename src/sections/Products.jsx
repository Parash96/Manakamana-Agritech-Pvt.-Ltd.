import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { openChat } from '../chat/chatBus.js';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import ProductModal from './ProductModal.jsx';

export default function Products() {
  const { t } = useLang();
  const s = site.productsSection;
  const [openId, setOpenId] = useState(null);
  const current = site.products.find((p) => p.id === openId);
  return (
    <section id="products" aria-labelledby="products-title" className="bg-surface py-24 md:py-36">
      <div className="wrap">
        <SectionHeading id="products-title" eyebrow={t(s.eyebrow)} title={t(s.heading)} />
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {site.products.map((p, i) => (
            <article key={p.id} className="product-card group flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-ground ring-1 ring-line">
              <button type="button" onClick={() => setOpenId(p.id)} className="relative block aspect-[4/3] overflow-hidden text-left" tabIndex={-1} aria-hidden="true">
                <Img name={p.image} sizes="(min-width: 1024px) 30vw, 100vw" className={`product-img h-full w-full ${p.imageFit === 'contain' ? 'bg-[#E6E7E3] object-contain' : 'object-cover'}`} />
                <span className="absolute top-4 left-4 rounded-full bg-surface/90 px-3 py-1 font-display text-sm font-semibold text-primary">0{i + 1}</span>
              </button>
              <div className="flex flex-1 flex-col p-7 md:p-8">
                <p className="text-sm font-semibold tracking-wide text-soil">{t(p.brandName)}</p>
                <h3 className="mt-2 text-[1.7rem] font-semibold text-primary">{t(p.name)}</h3>
                <p className="mt-3 flex-1 text-muted">{t(p.short)}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setOpenId(p.id)} className="btn btn-dark">
                    {t(s.viewDetails)}<span className="sr-only">: {t(p.name)}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => openChat({ product: p.id })} className="btn btn-primary">
                    {t(s.inquire)}<span className="sr-only">: {t(p.name)}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      {current && <ProductModal product={current} onClose={() => setOpenId(null)} />}
    </section>
  );
}
