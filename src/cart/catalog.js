import site from '../config/site.config.js';

const STANDARD = 'standard';

/**
 * The packs a product can be ordered in: [{ key, label: {en, ne}, price (NPR) | null }].
 * Prices come from site.config (reference prices, owner to confirm); null = price on request.
 * A product whose pack sizes are still 'TODO' gets one "Standard pack" priced on request.
 */
export function packOptions(product) {
  if (!product) return [];
  const prices = product.packPrices ?? {};
  if (!Array.isArray(product.packSizes)) {
    return [{ key: STANDARD, label: site.productsSection.standardPack, price: null }];
  }
  return product.packSizes.map((size) => {
    const price = prices[size];
    return { key: size, label: { en: size, ne: toNeDigits(size) }, price: Number.isFinite(price) ? price : null };
  });
}

export function productById(id) {
  return site.products.find((p) => p.id === id) ?? null;
}

export function packOption(productId, packKey) {
  return packOptions(productById(productId)).find((o) => o.key === packKey) ?? null;
}

/** Price of one pack, or null (unknown product/pack, or priced on request). */
export function priceOf(productId, packKey) {
  return packOption(productId, packKey)?.price ?? null;
}

const DEV = '०१२३४५६७८९';
export function toNeDigits(s) {
  return String(s).replace(/\d/g, (d) => DEV[d]).replace(/\bkg\b/g, 'केजी');
}
