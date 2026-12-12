import site from '../config/site.config.js';
import { t } from '../i18n/t.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PATHS = { en: '/', ne: '/ne/' };

/** schema.org graph: LocalBusiness + its three products. */
export function structuredData(lang) {
  const c = site.contact;
  const url = site.seo.siteUrl + PATHS[lang];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        '@id': `${site.seo.siteUrl}/#business`,
        name: c.companyName,
        alternateName: c.emblemName,
        description: t(site.seo.description, lang),
        url,
        image: `${site.seo.siteUrl}${site.seo.ogImage}`,
        logo: `${site.seo.siteUrl}/favicon.svg`,
        telephone: c.phone.replace(/\s/g, ''),
        email: c.email,
        address: { '@type': 'PostalAddress', streetAddress: 'Dibyanagar', addressLocality: c.locality, addressRegion: c.region, addressCountry: c.country },
        areaServed: 'NP',
        sameAs: [c.facebook],
        knowsLanguage: ['en', 'ne'],
      },
      ...site.products.map((p) => ({
        '@type': 'Product',
        name: t(p.name, lang),
        description: t(p.short, lang),
        category: 'Organic fertilizer',
        brand: { '@type': 'Brand', name: 'Manakamana Agri Mal' },
        manufacturer: { '@id': `${site.seo.siteUrl}/#business` },
      })),
    ],
  };
}

/** Everything that goes in <head> for one language page. */
export function headTags(lang) {
  const s = site.seo;
  const url = s.siteUrl + PATHS[lang];
  const title = t(s.title, lang);
  const desc = t(s.description, lang);
  const img = s.siteUrl + s.ogImage;
  return [
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${s.siteUrl}/" />`,
    `<link rel="alternate" hreflang="ne" href="${s.siteUrl}/ne/" />`,
    `<link rel="alternate" hreflang="x-default" href="${s.siteUrl}/" />`,
    `<meta name="theme-color" content="${s.themeColor}" />`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Manakamana Agritech" />`,
    `<meta property="og:locale" content="${lang === 'ne' ? 'ne_NP' : 'en_US'}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    // Fonts used above the fold
    `<link rel="preload" href="/fonts/clash-display-700.woff2" as="font" type="font/woff2" crossorigin />`,
    lang === 'ne'
      ? `<link rel="preload" href="/fonts/mukta-700-devanagari.woff2" as="font" type="font/woff2" crossorigin />`
      : `<link rel="preload" href="/fonts/inter-var-latin.woff2" as="font" type="font/woff2" crossorigin />`,
    `<script type="application/ld+json">${JSON.stringify(structuredData(lang)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}
