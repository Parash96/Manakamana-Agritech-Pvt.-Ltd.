import site from '../config/site.config.js';
import { t } from '../i18n/t.js';

const label = (list, value, lang) => t(list.find((x) => x.value === value)?.label ?? value ?? '', lang);

/** Human-readable name of the chosen product ('all' → "All three"). */
export function productLabel(value, lang = 'en') {
  const p = site.products.find((x) => x.id === value);
  if (p) return t(p.name, lang);
  return label(site.chat.productChoices, value, lang);
}

export function buyerTypeLabel(value, lang = 'en') {
  return label(site.chat.buyerTypes, value, lang);
}

/** Plain-text inquiry summary, used for WhatsApp and email. */
export function inquirySummary(data, lang = 'en') {
  const L = site.chat.summary;
  const rows = [
    [L.name, data.name],
    [L.buyerType, data.buyerType && buyerTypeLabel(data.buyerType, lang)],
    [L.product, data.product && productLabel(data.product, lang)],
    [L.quantity, data.quantity],
    [L.location, data.location],
    [L.phone, data.phone],
  ].filter(([, v]) => v);
  return [t(L.title, lang), ...rows.map(([k, v]) => `${t(k, lang)}: ${v}`)].join('\n');
}

/** wa.me link to our WhatsApp with the inquiry pre-filled. */
export function whatsappUrl(data, lang = 'en') {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(inquirySummary(data, lang))}`;
}

/**
 * Email a copy of the inquiry through Formspree so no lead is lost.
 * Never throws. Returns { ok: true } or { ok: false, reason }.
 */
export async function submitInquiry(data, { formspreeId = site.contact.formspreeId, fetchImpl = globalThis.fetch, lang = 'en', source = 'chat' } = {}) {
  if (!formspreeId) return { ok: false, reason: 'no-endpoint' };
  const body = {
    _subject: `Website inquiry: ${data.name || 'visitor'} (${data.product ? productLabel(data.product, 'en') : 'general'})`,
    source,
    language: lang,
    name: data.name,
    phone: data.phone,
    buyerType: data.buyerType ? buyerTypeLabel(data.buyerType, 'en') : undefined,
    product: data.product ? productLabel(data.product, 'en') : undefined,
    quantity: data.quantity,
    location: data.location,
    message: data.message,
    summary: inquirySummary(data, 'en'),
  };
  try {
    const res = await fetchImpl(`https://formspree.io/f/${formspreeId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    return res.ok ? { ok: true } : { ok: false, reason: 'http' };
  } catch {
    return { ok: false, reason: 'network' };
  }
}
