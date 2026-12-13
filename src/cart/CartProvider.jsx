import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { cartStore, cartTotals } from './cartStore.js';
import { priceOf } from './catalog.js';
import { cartUiReducer, initialCartUi, readFlag, writeFlag, DISMISSED_KEY, BAR_MIN_KEY } from './cartUi.js';

const CartContext = createContext(null);

/**
 * Cart state for the whole page: lines in localStorage, the drawer / status bar / checkout state
 * machine (cartUi.js), the "dismissed" and "minimised" flags in sessionStorage. The prerendered
 * page renders an empty cart; the saved one is loaded after hydration (ready).
 */
export function CartProvider({ children }) {
  const [lines, setLines] = useState([]);
  const [ready, setReady] = useState(false);
  const [ui, dispatch] = useReducer(cartUiReducer, undefined, () => initialCartUi());
  const loaded = useRef(false);

  useEffect(() => {
    setLines(cartStore.load());
    if (readFlag(DISMISSED_KEY)) dispatch({ type: 'close' });
    if (readFlag(BAR_MIN_KEY)) dispatch({ type: 'minimise' });
    loaded.current = true;
    setReady(true);
    // another tab changed the cart
    const onStorage = (e) => {
      if (e.key === null || e.key === 'mka-cart') setLines(cartStore.load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (loaded.current) cartStore.save(lines);
  }, [lines]);
  useEffect(() => {
    if (ready) writeFlag(DISMISSED_KEY, ui.dismissed);
  }, [ready, ui.dismissed]);
  useEffect(() => {
    if (ready) writeFlag(BAR_MIN_KEY, ui.min);
  }, [ready, ui.min]);

  const add = useCallback((productId, packKey, qty = 1) => {
    setLines((ls) => cartStore.add(ls, { productId, packKey, qty }));
    dispatch({ type: 'added', productId, at: Date.now() });
  }, []);
  const setQty = useCallback((productId, packKey, qty) => setLines((ls) => cartStore.setQty(ls, productId, packKey, qty)), []);
  const remove = useCallback((productId, packKey) => setLines((ls) => cartStore.remove(ls, productId, packKey)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const totals = cartTotals(lines, priceOf);
    return {
      lines, ready, ui, totals, add, setQty, remove, clear,
      open: () => dispatch({ type: 'open' }),
      close: () => dispatch({ type: 'close' }),
      checkout: () => dispatch({ type: 'checkout' }),
      closeCheckout: () => dispatch({ type: 'closeCheckout' }),
      sent: () => {
        setLines([]);
        dispatch({ type: 'sent' });
      },
      minimise: () => dispatch({ type: 'minimise' }),
      expand: () => dispatch({ type: 'expand' }),
    };
  }, [lines, ready, ui, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart outside <CartProvider>');
  return c;
}

/** For components that may render without a provider (tests of single sections). */
export function useOptionalCart() {
  return useContext(CartContext);
}
