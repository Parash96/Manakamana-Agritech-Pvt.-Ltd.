import { X } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import Modal from '../components/Modal.jsx';
import CartLines, { CartTotal } from './CartLines.jsx';
import { useCart } from './CartProvider.jsx';

/** Slide-in cart: edit quantities, remove, see the estimated total, go to checkout. */
export default function CartDrawer() {
  const { t } = useLang();
  const cart = useCart();
  const c = site.cart;
  if (!cart.ui.drawer) return null;
  const empty = cart.lines.length === 0;
  return (
    <Modal variant="drawer" onClose={cart.close} labelledBy="cart-title" className="drawer-panel flex h-full w-[min(28rem,100vw)] flex-col bg-surface">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 id="cart-title" className="text-2xl font-bold text-primary">{t(c.title)}</h2>
        <button type="button" onClick={cart.close} data-autofocus className="grid h-11 w-11 place-items-center rounded-full text-primary ring-1 ring-line hover:bg-ground" aria-label={t(c.close)}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-6" data-lenis-prevent>
        {empty ? (
          <div className="py-12 text-center">
            <p className="text-muted">{t(c.empty)}</p>
            <a href="#products" onClick={cart.close} className="btn btn-ghost mt-5 text-primary">{t(c.browse)}</a>
          </div>
        ) : (
          <CartLines />
        )}
      </div>
      {!empty && (
        <div className="border-t border-line px-6 py-5">
          <CartTotal />
          <button type="button" onClick={cart.checkout} className="btn btn-primary mt-4 w-full">{t(c.checkout)}</button>
        </div>
      )}
    </Modal>
  );
}
