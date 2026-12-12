// Dev helper: screenshot the hero intro at several scroll progress points.
// Usage: node scripts/dev/shoot-hero.mjs <url> <outDir> [width] [height]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const [url = 'http://localhost:5173/', out = 'shots', w = '1440', h = '900'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 1, isMobile: +w < 768, hasTouch: +w < 768 });
page.on('console', (m) => (m.type() === 'error' || m.type() === 'warn') && console.log('[console]', m.type(), m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(url, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 1500));
const mode = await page.$eval('#home', (el) => el.dataset.heroMode);
console.log('hero mode:', mode);
const pin = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const dist = (+w < 768 ? 1.8 : 3) * +h;
for (const p of [0, 0.08, 0.16, 0.3, 0.45, 0.6, 0.72, 0.85, 1]) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(p * dist));
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: `${out}/hero-${w}-${String(p).padEnd(4, '0')}.png` });
}
console.log('scrollable px', pin);
await browser.close();
