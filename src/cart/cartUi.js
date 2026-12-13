/**
 * Drawer / status bar / checkout state machine (pure).
 *  - The first add opens the drawer. Closing it (X, Esc, backdrop) marks the cart "dismissed"
 *    for the session; after that, adds pulse the status bar ("+ name added") instead.
 *  - View cart reopens the drawer; Checkout closes it and opens the checkout panel.
 *  - The bar can be minimised to a pill; it hides when the cart is empty, while the drawer or
 *    the checkout is open (barVisible).
 */
export const DISMISSED_KEY = 'mka-cart-dismissed';
export const BAR_MIN_KEY = 'mka-cart-bar-min';

export function initialCartUi({ dismissed = false, min = false } = {}) {
  return { drawer: false, checkout: false, dismissed, min, pulse: 0, lastAdded: null };
}

export function cartUiReducer(s, a) {
  switch (a.type) {
    case 'added': {
      const lastAdded = { productId: a.productId, at: a.at };
      if (!s.dismissed && !s.checkout) return { ...s, drawer: true, lastAdded };
      return { ...s, pulse: s.pulse + 1, lastAdded };
    }
    case 'open':
      return { ...s, drawer: true, checkout: false };
    case 'close':
      return { ...s, drawer: false, dismissed: true };
    case 'checkout':
      return { ...s, drawer: false, checkout: true, dismissed: true };
    case 'closeCheckout':
    case 'sent':
      return { ...s, checkout: false };
    case 'minimise':
      return { ...s, min: true };
    case 'expand':
      return { ...s, min: false };
    default:
      return s;
  }
}

export function barVisible({ ready, count, drawer, checkout }) {
  return !!ready && count > 0 && !drawer && !checkout;
}

export function readFlag(key) {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeFlag(key, on) {
  try {
    if (on) window.sessionStorage.setItem(key, '1');
    else window.sessionStorage.removeItem(key);
  } catch {
    /* private mode */
  }
}
