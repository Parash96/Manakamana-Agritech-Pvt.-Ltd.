import { packOption } from './catalog.js';

/**
 * Cart lines: { productId, packKey, qty }. Prices are looked up from site.config when shown,
 * so a saved cart never carries a stale price. Pure functions + localStorage persistence
 * (adapted from the Manakamana Flora Farm cart).
 */
export const CART_KEY = 'mka-cart';
const MIN = 1;
const MAX = 999;
const clamp = (n) => Math.min(MAX, Math.max(MIN, Math.trunc(Number.isFinite(n) ? n : MIN)));
const same = (l, productId, packKey) => l.productId === productId && l.packKey === packKey;

function storage() {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

const isLine = (l) => !!l && typeof l === 'object' && typeof l.productId === 'string' && typeof l.packKey === 'string' && typeof l.qty === 'number';

export const cartStore = {
  load() {
    const s = storage();
    if (!s) return [];
    try {
      const data = JSON.parse(s.getItem(CART_KEY) || 'null');
      if (!data || data.v !== 1 || !Array.isArray(data.lines)) return [];
      // Drop lines for products or packs that no longer exist.
      return data.lines.filter((l) => isLine(l) && packOption(l.productId, l.packKey)).map((l) => ({ productId: l.productId, packKey: l.packKey, qty: clamp(l.qty) }));
    } catch {
      return [];
    }
  },
  save(lines) {
    const s = storage();
    if (!s) return;
    try {
      s.setItem(CART_KEY, JSON.stringify({ v: 1, lines }));
    } catch {
      /* quota or private mode */
    }
  },
  add(lines, line) {
    const i = lines.findIndex((l) => same(l, line.productId, line.packKey));
    if (i === -1) return [...lines, { productId: line.productId, packKey: line.packKey, qty: clamp(line.qty) }];
    return lines.map((l, j) => (j === i ? { ...l, qty: clamp(l.qty + line.qty) } : l));
  },
  setQty(lines, productId, packKey, qty) {
    return lines.map((l) => (same(l, productId, packKey) ? { ...l, qty: clamp(qty) } : l));
  },
  remove(lines, productId, packKey) {
    return lines.filter((l) => !same(l, productId, packKey));
  },
  count(lines) {
    return lines.reduce((n, l) => n + l.qty, 0);
  },
};

/** Totals: priced lines are summed; lines priced on request are counted in `unpriced`, not in `total`. */
export function cartTotals(lines, priceOf) {
  let total = 0, priced = 0, unpriced = 0, count = 0;
  for (const l of lines) {
    count += l.qty;
    const p = priceOf(l.productId, l.packKey);
    if (p === null || p === undefined) unpriced++;
    else {
      priced++;
      total += p * l.qty;
    }
  }
  return { count, total, unpriced, priced };
}
