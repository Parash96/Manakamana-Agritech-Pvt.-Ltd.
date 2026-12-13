import { describe, it, expect, beforeEach } from 'vitest';
import { cartStore, cartTotals, CART_KEY } from '../cart/cartStore.js';
import { packOptions, priceOf } from '../cart/catalog.js';
import site from '../config/site.config.js';

const phosphate = site.products.find((p) => p.id === 'phosphate');
const bonemeal = site.products.find((p) => p.id === 'bonemeal');

beforeEach(() => window.localStorage.clear());

describe('catalog: pack options and prices', () => {
  it('lists each pack size of a product with its reference price', () => {
    const opts = packOptions(phosphate);
    expect(opts.map((o) => o.key)).toEqual(['1 kg', '5 kg', '30 kg']);
    for (const o of opts) expect(o.price === null || (Number.isInteger(o.price) && o.price > 0)).toBe(true);
  });

  it('a product whose pack sizes are unknown gets one "Standard pack" option priced on request', () => {
    const opts = packOptions(bonemeal);
    expect(opts).toHaveLength(1);
    expect(opts[0].key).toBe('standard');
    expect(opts[0].label.en).toBe('Standard pack');
    expect(opts[0].price).toBeNull();
  });

  it('every priced product flags its prices as reference prices', () => {
    for (const p of site.products) {
      if (packOptions(p).some((o) => o.price !== null)) expect(p.priceIsReference).toBe(true);
    }
  });

  it('priceOf finds a line price, null for unknown products or packs', () => {
    expect(priceOf('phosphate', '1 kg')).toBe(packOptions(phosphate)[0].price);
    expect(priceOf('nope', '1 kg')).toBeNull();
    expect(priceOf('phosphate', '99 kg')).toBeNull();
  });
});

describe('cart store', () => {
  it('adds a line and merges the same product + pack', () => {
    let lines = cartStore.add([], { productId: 'phosphate', packKey: '1 kg', qty: 2 });
    lines = cartStore.add(lines, { productId: 'phosphate', packKey: '1 kg', qty: 3 });
    expect(lines).toEqual([{ productId: 'phosphate', packKey: '1 kg', qty: 5 }]);
  });

  it('keeps different packs apart; setQty clamps to 1..999; remove drops the line', () => {
    let lines = cartStore.add([], { productId: 'phosphate', packKey: '1 kg', qty: 1 });
    lines = cartStore.add(lines, { productId: 'phosphate', packKey: '5 kg', qty: 1 });
    expect(lines).toHaveLength(2);
    lines = cartStore.setQty(lines, 'phosphate', '5 kg', 0);
    expect(lines[1].qty).toBe(1);
    lines = cartStore.setQty(lines, 'phosphate', '5 kg', 5000);
    expect(lines[1].qty).toBe(999);
    lines = cartStore.setQty(lines, 'phosphate', '5 kg', 2.7);
    expect(lines[1].qty).toBe(2);
    lines = cartStore.remove(lines, 'phosphate', '1 kg');
    expect(lines).toEqual([{ productId: 'phosphate', packKey: '5 kg', qty: 2 }]);
  });

  it('round-trips through localStorage', () => {
    const lines = cartStore.add([], { productId: 'carbon', packKey: '1 kg', qty: 4 });
    cartStore.save(lines);
    expect(JSON.parse(window.localStorage.getItem(CART_KEY)).v).toBe(1);
    expect(cartStore.load()).toEqual(lines);
  });

  it('corrupt, foreign or other-version storage loads as an empty cart; bad lines are dropped', () => {
    window.localStorage.setItem(CART_KEY, '{nope');
    expect(cartStore.load()).toEqual([]);
    window.localStorage.setItem(CART_KEY, JSON.stringify({ v: 2, lines: [] }));
    expect(cartStore.load()).toEqual([]);
    window.localStorage.setItem(CART_KEY, JSON.stringify({ v: 1, lines: [{ productId: 'carbon', packKey: '1 kg', qty: 2 }, { productId: 3 }, { productId: 'ghost', packKey: '1 kg', qty: 1 }] }));
    expect(cartStore.load()).toEqual([{ productId: 'carbon', packKey: '1 kg', qty: 2 }]);
  });

  it('counts items', () => {
    let lines = cartStore.add([], { productId: 'phosphate', packKey: '1 kg', qty: 2 });
    lines = cartStore.add(lines, { productId: 'bonemeal', packKey: 'standard', qty: 1 });
    expect(cartStore.count(lines)).toBe(3);
  });
});

describe('totals', () => {
  it('sums priced lines and leaves lines priced on request out of the total', () => {
    const price = (id, key) => ({ 'a|1': 100, 'b|1': 250 })[`${id}|${key}`] ?? null;
    const lines = [
      { productId: 'a', packKey: '1', qty: 3 },
      { productId: 'b', packKey: '1', qty: 2 },
      { productId: 'c', packKey: '1', qty: 5 },
    ];
    expect(cartTotals(lines, price)).toEqual({ count: 10, total: 800, unpriced: 1, priced: 2 });
  });

  it('an empty cart totals zero', () => {
    expect(cartTotals([], () => 1)).toEqual({ count: 0, total: 0, unpriced: 0, priced: 0 });
  });
});
