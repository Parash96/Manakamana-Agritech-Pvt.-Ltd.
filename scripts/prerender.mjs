/**
 * After `vite build`: render the React app to HTML for each language and write
 *   dist/index.html (English) and dist/ne/index.html (Nepali),
 * plus dist/sitemap.xml. Crawlers and first paint get real content; the
 * browser then hydrates the same markup.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(ROOT, 'dist');
const { render } = await import(path.join(ROOT, 'dist-ssr/entry-server.js'));
const { default: site } = await import(path.join(ROOT, 'src/config/site.config.js'));
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [lang, out] of [['en', 'index.html'], ['ne', 'ne/index.html']]) {
  const { html, head, title } = render(lang);
  const page = template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace('<!--app-head-->', head)
    .replace('<!--app-html-->', html);
  fs.mkdirSync(path.dirname(path.join(dist, out)), { recursive: true });
  fs.writeFileSync(path.join(dist, out), page);
  console.log(`prerendered /${out.replace('index.html', '')} (${lang}) ${(page.length / 1024).toFixed(0)} KB`);
}

const today = new Date().toISOString().slice(0, 10);
const urls = ['/', '/ne/'].map(
  (p) => `  <url><loc>${site.seo.siteUrl}${p}</loc><lastmod>${today}</lastmod>` +
    `<xhtml:link rel="alternate" hreflang="en" href="${site.seo.siteUrl}/"/><xhtml:link rel="alternate" hreflang="ne" href="${site.seo.siteUrl}/ne/"/></url>`,
);
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
);
// Photo credits page (linked once from the footer).
const credits = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/assets/photo-credits.json'), 'utf8'));
const e = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
fs.writeFileSync(path.join(dist, 'credits.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Photo credits | Manakamana Agritech</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>body{font:17px/1.6 system-ui,sans-serif;background:#F4EDE6;color:#1A2A1E;max-width:44rem;margin:0 auto;padding:4rem 1.5rem}h1{color:#1E4D2B;line-height:1.1}a{color:#1E4D2B}li{padding:.6rem 0;border-bottom:1px solid #E3D8CC}a:focus-visible{outline:3px solid #1E4D2B;outline-offset:3px}</style></head>
<body><p><a href="/">← Manakamana Agritech</a></p><h1>Photo credits</h1>
<p>Our own photographs come from Manakamana Agritech. These stand-in photographs are from Wikimedia Commons, used under their licences:</p>
<ul>${credits.map((c) => `<li><a href="${e(c.page)}">${e(c.by)}</a>, <a href="${e(c.licenceUrl)}">${e(c.licence)}</a>${c.adapted ? ` (adapted: ${e(c.adapted)})` : ''}</li>`).join('')}</ul></body></html>
`);
fs.rmSync(path.join(ROOT, 'dist-ssr'), { recursive: true, force: true });
console.log('sitemap.xml written');
