// Dev helper: full-page screenshots, section by section, at a given width.
// Usage: node scripts/dev/shoot-page.mjs <url> <outDir> [width] [height]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const [url = 'http://localhost:5173/', out = 'shots', w = '1440', h = '900'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, isMobile: +w < 768, hasTouch: +w < 768 });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('console', (m) => m.type() === 'error' && console.log('[console]', m.text()));
await page.goto(url, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 1000));
const ids = await page.$$eval('main > section[id], footer', (els) => els.map((e) => e.id || 'footer'));
for (const id of ids) {
  if (id === 'home') continue;
  await page.evaluate((sel) => { const el = sel === 'footer' ? document.querySelector('footer') : document.getElementById(sel); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 0); }, id);
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: `${out}/${w}-${id}.png` });
}
console.log('sections:', ids.join(', '));
await browser.close();
