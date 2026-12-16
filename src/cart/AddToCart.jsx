import { useId, useState } from 'react';
import { Minus, Plus, ShoppingBasket } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { formatNumber } from '../i18n/formatNumber.js';
import { packOptions } from './catalog.js';
import { formatNpr } from './orderMessage.js';
import { useOptionalCart } from './CartProvider.jsx';

/**
 * Pack size + quantity + "Add to cart" for one product (ring cards and the product modal).
 * compact: one row, for the ring cards.
 */
export default function AddToCart({ product, compact = false, onAdded, tone = 'light' }) {
  const { t, lang } = useLang();
  const cart = useOptionalCart();
  const s = site.productsSection;
  const options = packOptions(product);
  const [packKey, setPackKey] = useState(options[0]?.key);
  const [qty, setQty] = useState(1);
  const id = useId();
  if (!cart || !options.length) return null;
  const opt = options.find((o) => o.key === packKey) ?? options[0];
  const price = opt.price === null ? t(s.priceOnRequest) : formatNpr(opt.price, lang);
  const add = () => {
    cart.add(product.id, opt.key, qty);
    setQty(1);
    onAdded?.();
  };
  const field = tone === 'dark' ? 'bg-white/10 text-white ring-white/25' : 'bg-surface text-ink ring-line';

  return (
    <div className={compact ? 'atc atc-compact' : 'atc'}>
      <div className={`flex flex-wrap items-end gap-2 ${compact ? '' : 'sm:gap-3'}`}>
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold" htmlFor={`${id}-pack`}>
          <span className={tone === 'dark' ? 'text-white/80' : 'text-muted'}>{t(s.packLabel)}</span>
          {options.length > 1 ? (
            <select
              id={`${id}-pack`}
              value={opt.key}
              onChange={(e) => setPackKey(e.target.value)}
              className={`h-11 w-full rounded-full px-3 text-base font-medium ring-1 lg:text-sm ${field}`}
            >
              {options.map((o) => (
                <option key={o.key} value={o.key}>{t(o.label)}</option>
              ))}
            </select>
          ) : (
            <output id={`${id}-pack`} className={`flex h-11 items-center rounded-full px-3 text-sm font-medium ring-1 ${field}`}>{t(opt.label)}</output>
          )}
        </label>
        <div className="flex flex-col gap-1 text-xs font-semibold">
          <span id={`${id}-qty`} className={tone === 'dark' ? 'text-white/80' : 'text-muted'}>{t(s.qtyLabel)}</span>
          <div role="group" aria-labelledby={`${id}-qty`} className={`flex h-11 items-center rounded-full ring-1 ${field}`}>
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="relative grid h-11 w-10 place-items-center rounded-full after:absolute after:-inset-x-0.5 after:inset-y-0 after:content-['']" aria-label={t(site.cart.decrease, { name: t(product.name) })}>
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-6 text-center text-sm tabular-nums" aria-live="polite">{formatNumber(qty, lang)}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(999, q + 1))} className="relative grid h-11 w-10 place-items-center rounded-full after:absolute after:-inset-x-0.5 after:inset-y-0 after:content-['']" aria-label={t(site.cart.increase, { name: t(product.name) })}>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <div className={`mt-3 flex items-center gap-3 ${compact ? 'justify-between' : 'flex-wrap'}`}>
        <p className={`min-w-0 text-sm ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>
          <span className="font-semibold">{price}</span>
          {opt.price !== null && product.priceIsReference && <span className={`block text-xs ${tone === 'dark' ? 'text-white/75' : 'text-muted'}`}>{t(s.referencePrice)}</span>}
        </p>
        <button type="button" onClick={add} className="btn btn-primary min-h-11 shrink-0 px-4 py-2 text-sm">
          <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
          {t(s.addToCart)}<span className="sr-only">: {t(product.name)}</span>
        </button>
      </div>
    </div>
  );
}
