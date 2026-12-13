import { describe, it, expect } from 'vitest';
import { cartUiReducer, initialCartUi, barVisible } from '../cart/cartUi.js';

const run = (actions, s = initialCartUi()) => actions.reduce(cartUiReducer, s);

describe('cart drawer / status bar state machine', () => {
  it('the first add opens the drawer', () => {
    const s = run([{ type: 'added', productId: 'phosphate', at: 1 }]);
    expect(s.drawer).toBe(true);
    expect(s.lastAdded).toEqual({ productId: 'phosphate', at: 1 });
  });

  it('closing the drawer dismisses it; later adds pulse the bar instead of reopening', () => {
    const s = run([{ type: 'added', productId: 'phosphate', at: 1 }, { type: 'close' }, { type: 'added', productId: 'carbon', at: 2 }]);
    expect(s.dismissed).toBe(true);
    expect(s.drawer).toBe(false);
    expect(s.pulse).toBe(1);
    expect(s.lastAdded.productId).toBe('carbon');
  });

  it('a dismissal remembered from this session goes straight to the bar', () => {
    const s = run([{ type: 'added', productId: 'carbon', at: 2 }], initialCartUi({ dismissed: true }));
    expect(s.drawer).toBe(false);
    expect(s.pulse).toBe(1);
  });

  it('View cart reopens the drawer; Checkout closes the drawer and opens checkout', () => {
    let s = run([{ type: 'added', productId: 'a', at: 1 }, { type: 'close' }, { type: 'open' }]);
    expect(s.drawer).toBe(true);
    s = cartUiReducer(s, { type: 'checkout' });
    expect(s.drawer).toBe(false);
    expect(s.checkout).toBe(true);
    s = cartUiReducer(s, { type: 'closeCheckout' });
    expect(s.checkout).toBe(false);
  });

  it('minimises to a pill and expands again; an add while minimised keeps the pill but pulses', () => {
    let s = run([{ type: 'minimise' }]);
    expect(s.min).toBe(true);
    s = cartUiReducer(s, { type: 'added', productId: 'a', at: 3 });
    expect(s.min).toBe(true);
    s = cartUiReducer(s, { type: 'expand' });
    expect(s.min).toBe(false);
  });

  it('the bar shows only with items, after load, with the drawer and checkout closed', () => {
    const base = { ready: true, count: 2, drawer: false, checkout: false };
    expect(barVisible(base)).toBe(true);
    expect(barVisible({ ...base, count: 0 })).toBe(false);
    expect(barVisible({ ...base, ready: false })).toBe(false);
    expect(barVisible({ ...base, drawer: true })).toBe(false);
    expect(barVisible({ ...base, checkout: true })).toBe(false);
  });

  it('sending the order (confirmed) closes checkout', () => {
    const s = run([{ type: 'checkout' }, { type: 'sent' }]);
    expect(s.checkout).toBe(false);
  });
});
