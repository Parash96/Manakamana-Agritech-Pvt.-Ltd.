import site from '../config/site.config.js';
import { t } from '../i18n/t.js';
import { formatNumber } from '../i18n/formatNumber.js';
import { packOption, priceOf, productById } from './catalog.js';
import { cartTotals } from './cartStore.js';

export const formatNpr = (n, lang) => `${t(site.cart.currency, lang)} ${formatNumber(n, lang)}`;

/**
 * The order text sent to the team (WhatsApp / email / clipboard). Written in the page language;
 * each product carries its name in the other language too, so whoever reads it understands it.
 */
export function buildOrderMessage({ lines, customer, lang }) {
  const m = site.checkout.message;
  const other = lang === 'en' ? 'ne' : 'en';
  const L = (v) => t(v, lang);
  const out = [`${L(m.title)}`, '', `${L(m.items)}:`];
  lines.forEach((l, i) => {
    const p = productById(l.productId);
    const opt = packOption(l.productId, l.packKey);
    const price = priceOf(l.productId, l.packKey);
    const name = `${t(p.name, lang)} (${t(p.name, other)})`;
    const amount = price === null ? L(site.productsSection.priceOnRequest) : formatNpr(price * l.qty, lang);
    out.push(`${formatNumber(i + 1, lang)}. ${name}: ${t(opt.label, lang)} × ${formatNumber(l.qty, lang)} = ${amount}`);
  });
  const tot = cartTotals(lines, priceOf);
  out.push('');
  out.push(`${L(m.total)}: ${formatNpr(tot.total, lang)}`);
  if (tot.unpriced > 0) out.push(L(site.cart.unpricedNote));
  out.push(L(m.confirm));
  out.push('');
  out.push(`${L(m.name)}: ${customer.name}`);
  out.push(`${L(m.phone)}: ${customer.phone}`);
  out.push(`${L(m.address)}: ${customer.address}`);
  out.push(`${L(m.district)}: ${customer.district}`);
  if (customer.note && customer.note.trim()) out.push(`${L(m.note)}: ${customer.note.trim()}`);
  return out.join('\n');
}

export function whatsappOrderUrl(number, text) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function mailtoOrderUrl(email, subject, body) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
