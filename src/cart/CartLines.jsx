import { Minus, Plus, Trash2 } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { formatNumber } from '../i18n/formatNumber.js';
import Img from '../components/Img.jsx';
import { packOption, productById } from './catalog.js';
import { formatNpr } from './orderMessage.js';
import { useCart } from './CartProvider.jsx';

/** The cart's lines with quantity steppers and remove; editable or read-only (checkout summary). */
export default function CartLines({ editable = true }) {
  const { t, lang } = useLang();
  const { lines, setQty, remove } = useCart();
  const c = site.cart;
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => {
        const p = productById(l.productId);
        const o = packOption(l.productId, l.packKey);
        if (!p || !o) return null;
        const name = t(p.name);
        return (
          <li key={`${l.productId}-${l.packKey}`} className="flex gap-3 py-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ground">
              <Img name={p.image} sizes="64px" className={`h-full w-full ${p.imageFit === 'contain' ? 'object-contain' : 'object-cover'}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-primary">{name}</p>
              <p className="text-sm text-muted">
                {t(o.label)} · {o.price === null ? t(site.productsSection.priceOnRequest) : `${formatNpr(o.price, lang)} ${t(c.each)}`}
              </p>
              {editable ? (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex h-10 items-center rounded-full ring-1 ring-line">
                    <button type="button" onClick={() => (l.qty > 1 ? setQty(l.productId, l.packKey, l.qty - 1) : remove(l.productId, l.packKey))} className="relative grid h-10 w-10 place-items-center rounded-full after:absolute after:-inset-0.5 after:content-[''] hover:bg-ground" aria-label={t(c.decrease, { name })}>
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-7 text-center text-sm tabular-nums" aria-label={`${t(c.quantity)} ${formatNumber(l.qty, lang)}`}>{formatNumber(l.qty, lang)}</span>
                    <button type="button" onClick={() => setQty(l.productId, l.packKey, l.qty + 1)} className="relative grid h-10 w-10 place-items-center rounded-full after:absolute after:-inset-0.5 after:content-[''] hover:bg-ground" aria-label={t(c.increase, { name })}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(l.productId, l.packKey)} className="relative grid h-10 w-10 place-items-center rounded-full text-muted after:absolute after:-inset-0.5 after:content-[''] hover:bg-ground hover:text-soil" aria-label={t(c.remove, { name })}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <p className="text-sm">× {formatNumber(l.qty, lang)}</p>
              )}
            </div>
            <p className="shrink-0 text-sm font-semibold tabular-nums">
              {o.price === null ? '—' : formatNpr(o.price * l.qty, lang)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** Estimated total + the notes that go with it. */
export function CartTotal() {
  const { t, lang } = useLang();
  const { totals } = useCart();
  const c = site.cart;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold text-primary">{t(c.estimatedTotal)}</p>
        <p className="text-xl font-bold tabular-nums text-primary">{formatNpr(totals.total, lang)}</p>
      </div>
      {totals.unpriced > 0 && <p className="mt-1 text-sm text-soil">{t(c.unpricedNote)}</p>}
      <p className="mt-1 text-sm text-muted">{t(c.confirmNote)}</p>
    </div>
  );
}
