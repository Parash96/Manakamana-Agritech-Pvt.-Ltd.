import { useEffect, useRef, useState } from 'react';
import { ChevronUp, Minus, ShoppingBasket } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { formatNumber } from '../i18n/formatNumber.js';
import { barVisible } from './cartUi.js';
import { productById } from './catalog.js';
import { formatNpr } from './orderMessage.js';
import { useCart } from './CartProvider.jsx';

export function itemsLabel(count, lang, t) {
  return count === 1 ? t(site.cart.oneItem) : t(site.cart.items, { n: formatNumber(count, lang) });
}

/**
 * Status bar (top right) once the drawer has been closed: count, estimated total, View cart,
 * Checkout. A later add pulses it and says "+ <product> added" instead of reopening the drawer.
 * It can be minimised to a pill; it hides while the cart is empty or the drawer/checkout is open.
 */
export default function CartBar() {
  const { t, lang } = useLang();
  const cart = useCart();
  const c = site.cart;
  const [note, setNote] = useState('');
  const [pulsing, setPulsing] = useState(false);
  const timers = useRef([]);
  const { ui, totals } = cart;
  // Phones: the full bar would sit on section headings, so it shows only while it has news.
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 639px)');
    if (!mq) return undefined;
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  useEffect(() => {
    if (!ui.pulse || !ui.lastAdded) return undefined;
    const p = productById(ui.lastAdded.productId);
    setNote(p ? t(c.added, { name: t(p.name) }) : '');
    setPulsing(false);
    const raf = requestAnimationFrame(() => setPulsing(true));
    timers.current.forEach(clearTimeout);
    timers.current = [setTimeout(() => setPulsing(false), 900), setTimeout(() => setNote(''), 3200)];
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ui.pulse]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const visible = barVisible({ ready: cart.ready, count: totals.count, drawer: ui.drawer, checkout: ui.checkout });
  const items = itemsLabel(totals.count, lang, t);
  const total = formatNpr(totals.total, lang);

  return (
    <div className="cart-bar-slot pointer-events-none fixed top-[5.25rem] right-0 z-40 sm:top-[5.75rem]">
      {/* announced for screen readers even when the bar is minimised */}
      <p className="sr-only" role="status" aria-live="polite">{note}</p>
      {visible && (ui.min || (phone && !note) ? (
        <button
          type="button"
          onClick={phone ? cart.open : cart.expand}
          className={`cart-pill pointer-events-auto mr-[var(--wrap-pad,1rem)] flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-ground shadow-lg ${pulsing ? 'is-pulsing' : ''}`}
          aria-label={phone ? t(c.headerLabel, { n: formatNumber(totals.count, lang) }) : t(c.expand, { items, total })}
        >
          <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">{formatNumber(totals.count, lang)}</span>
          <ChevronUp className="h-4 w-4 rotate-180" aria-hidden="true" />
        </button>
      ) : (
        <section
          aria-label={t(c.barLabel)}
          className={`cart-bar pointer-events-auto mr-[var(--wrap-pad,1rem)] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full bg-primary py-1.5 pr-1.5 pl-3 text-ground shadow-[0_18px_40px_-18px_rgb(10_30_15/0.7)] ${pulsing ? 'is-pulsing' : ''}`}
        >
          <ShoppingBasket className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0 px-1 leading-tight">
            <p className="truncate text-xs text-ground/80">{note || items}</p>
            <p className="text-sm font-semibold whitespace-nowrap tabular-nums">
              {total}
              {totals.unpriced > 0 && <span className="sr-only"> {t(c.unpricedNote)}</span>}
              {totals.unpriced > 0 && <span aria-hidden="true" className="ml-0.5 text-ground/75">+</span>}
            </p>
          </div>
          <button type="button" onClick={cart.open} className="btn btn-ghost min-h-11 px-3 py-2 text-sm">{t(c.view)}</button>
          <button type="button" onClick={cart.checkout} className="btn btn-primary min-h-11 px-3 py-2 text-sm">{t(c.checkout)}</button>
          <button type="button" onClick={cart.minimise} className="grid h-11 w-9 shrink-0 place-items-center rounded-full hover:bg-white/10" aria-label={t(c.minimise)}>
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      ))}
    </div>
  );
}
