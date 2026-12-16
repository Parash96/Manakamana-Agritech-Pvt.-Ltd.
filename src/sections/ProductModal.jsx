import { X, Check } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { openChat } from '../chat/chatBus.js';
import Modal from '../components/Modal.jsx';
import Img from '../components/Img.jsx';
import AddToCart from '../cart/AddToCart.jsx';

export default function ProductModal({ product: p, onClose }) {
  const { t } = useLang();
  const s = site.productsSection;
  const L = s.labels;
  const titleId = `product-${p.id}-title`;
  const inquire = () => {
    onClose();
    openChat({ product: p.id });
  };
  return (
    <Modal onClose={onClose} labelledBy={titleId} className="max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-t-[var(--radius-card)] bg-surface sm:rounded-[var(--radius-card)]">
      <button type="button" onClick={onClose} data-autofocus className="absolute top-4 right-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-surface/90 text-primary ring-1 ring-line hover:bg-ground" aria-label={t(s.close)}>
        <X className="h-5 w-5" />
      </button>
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="modal-photo aspect-[4/3] overflow-hidden bg-ground md:aspect-auto md:min-h-full">
          <Img name={p.image} sizes="(min-width: 768px) 45vw, 100vw" className={`modal-img h-full w-full ${p.imageFit === 'contain' ? 'bg-[#E6E7E3] object-contain' : 'object-cover'}`} />
        </div>
        <div className="min-w-0 p-7 md:p-10">
          <p className="text-sm font-semibold tracking-wide text-soil">{t(p.brandName)}</p>
          <h2 id={titleId} className="mt-2 text-[clamp(1.9rem,4vw,2.75rem)] font-bold text-primary">{t(p.name)}</h2>
          <p className="mt-4 leading-relaxed text-ink">{t(p.description)}</p>

          <h3 className="mt-8 text-xl font-semibold text-primary">{t(L.benefits)}</h3>
          <ul className="mt-3 space-y-2">
            {p.benefits.map((b) => (
              <li key={b.en} className="flex items-start gap-2"><Check className="mt-1 h-5 w-5 shrink-0 text-leaf" aria-hidden="true" />{t(b)}</li>
            ))}
          </ul>

          <h3 className="mt-8 text-xl font-semibold text-primary">{t(L.crops)}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.crops.map((c) => (
              <li key={c.en} className="rounded-full bg-leaf/15 px-3 py-1.5 text-sm text-primary">{t(c)}</li>
            ))}
          </ul>

          <h3 className="mt-8 text-xl font-semibold text-primary">{t(L.application)}</h3>
          <p className="mt-3 text-muted">{t(p.application.intro)}</p>
          {p.application.rows.length > 0 && (
            <div className="mt-4 overflow-x-auto rounded-2xl ring-1 ring-line">
              <table className="w-full min-w-[26rem] text-left text-sm">
                <thead className="bg-ground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">{t(L.crop)}</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{t(L.perKattha)}</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{t(L.perRopani)}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.application.rows.map((r) => (
                    <tr key={r.crop.en} className="border-t border-line">
                      <th scope="row" className="px-4 py-3 font-normal">{t(r.crop)}</th>
                      <td className="px-4 py-3 whitespace-nowrap">{r.kattha}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{r.ropani}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3 className="mt-8 text-xl font-semibold text-primary">{t(L.packSizes)}</h3>
          <p className="mt-2 text-lg font-semibold">{Array.isArray(p.packSizes) ? p.packSizes.join(' · ') : t(L.askPackSizes)}</p>

          <div className="mt-8 rounded-2xl bg-ground p-5 text-sm text-muted">
            <p className="font-semibold text-primary">{t(L.care)}</p>
            <p className="mt-1">{t(s.care)}</p>
          </div>

          <div className="mt-8 rounded-2xl bg-ground p-5">
            <AddToCart product={p} onAdded={onClose} />
          </div>

          <button type="button" onClick={inquire} className="btn btn-ghost mt-4 w-full text-primary sm:w-auto">
            {t(s.inquire)}<span className="sr-only">: {t(p.name)}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
