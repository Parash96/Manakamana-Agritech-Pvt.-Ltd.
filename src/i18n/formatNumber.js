const DEVANAGARI = '०१२३४५६७८९';

/**
 * Integer formatting that gives identical output in Node (prerender) and every
 * browser. Intl ne-NP output varies with each runtime's ICU data.
 * en: 700,000 · ne: ७,००,००० (Nepali/Indian lakh grouping, Devanagari digits)
 */
export function formatNumber(n, lang) {
  const s = String(Math.round(Math.abs(n)));
  let grouped;
  if (lang === 'ne') {
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3);
    grouped = rest ? `${rest.replace(/\B(?=(\d{2})+$)/g, ',')},${last3}` : last3;
    grouped = grouped.replace(/\d/g, (d) => DEVANAGARI[d]);
  } else {
    grouped = s.replace(/\B(?=(\d{3})+$)/g, ',');
  }
  return n < 0 ? `-${grouped}` : grouped;
}
