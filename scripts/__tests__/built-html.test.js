// Runs against the production build: npm run build && npm run test:build
import { test, expect } from 'vitest';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL(`../../dist/${p}`, import.meta.url), 'utf8');
const en = read('index.html');
const ne = read('ne/index.html');
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('english page head', () => {
  expect(en).toMatch(/<html lang="en"/);
  expect(en).toContain('<title>Manakamana Agritech | Organic Fertilizer Manufacturer in Chitwan, Nepal</title>');
  expect(en).toMatch(/<meta name="description" content="Manakamana Agritech makes 100% organic fertilizers/);
  expect(en).toContain('<link rel="canonical" href="https://manakamanaagritech.com.np/"');
  expect(en).toMatch(/<meta property="og:title" content="Manakamana Agritech/);
  expect(en).toContain('<meta property="og:image" content="https://manakamanaagritech.com.np/og-image.jpg"');
  expect(en).toContain('hreflang="en" href="https://manakamanaagritech.com.np/"');
  expect(en).toContain('hreflang="ne" href="https://manakamanaagritech.com.np/ne/"');
  expect(en).toContain('hreflang="x-default" href="https://manakamanaagritech.com.np/"');
});

test('LocalBusiness schema with phone and Chitwan address', () => {
  const biz = jsonLd(en).flatMap((d) => d['@graph'] ?? [d]).find((d) => d['@type'] === 'LocalBusiness');
  expect(biz.telephone).toBe('+9779801069699');
  expect(biz.address.addressLocality).toBe('Bharatpur');
  expect(biz.address.addressRegion).toBe('Chitwan');
  expect(biz.address.addressCountry).toBe('NP');
  expect(biz.sameAs).toContain('https://www.facebook.com/manakamanaagritech/');
});

test('english page body is prerendered', () => {
  expect(en).toContain('Nourish the Soil. Naturally.');
  expect(en).toContain('Organic Phosphate Fertilizer');
  expect(en).toContain('Chemical fertilizers are exhausting Nepal');
});

test('nepali page', () => {
  expect(ne).toMatch(/<html lang="ne"/);
  expect(ne).toContain('<title>मनकामना एग्रीटेक | चितवन, नेपालका जैविक मल उत्पादक</title>');
  expect(ne).toContain('<link rel="canonical" href="https://manakamanaagritech.com.np/ne/"');
  expect(ne).toContain('माटोलाई पोषण दिऔँ');
});

test('sitemap and robots', () => {
  const sm = read('sitemap.xml');
  expect(sm).toContain('<loc>https://manakamanaagritech.com.np/</loc>');
  expect(sm).toContain('<loc>https://manakamanaagritech.com.np/ne/</loc>');
  expect(read('robots.txt')).toContain('Sitemap: https://manakamanaagritech.com.np/sitemap.xml');
});
