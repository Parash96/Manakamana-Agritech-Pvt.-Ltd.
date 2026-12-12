// Simulates ONE two-finger touchpad stroke (a burst of wheel events with decaying
// momentum, ~1.2 s) and checks the intro plays to the end from it alone.
// Usage: node scripts/dev/swipe-check.mjs [url]
import puppeteer from 'puppeteer-core';

const url = process.argv[2] || 'http://localhost:4173/';
const b = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--ignore-gpu-blocklist', '--use-angle=metal', '--window-size=1440,1000'],
});
const p = await b.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: 'networkidle0' });
await p.mouse.move(700, 400);
await new Promise((r) => setTimeout(r, 1200));

const stroke = async () => {
  for (let i = 0; i < 45; i++) {
    await p.mouse.wheel({ deltaY: Math.max(2, 120 * Math.exp(-i / 10)) });
    await new Promise((r) => setTimeout(r, 26));
  }
};
const snap = () => p.evaluate(() => {
  const h = document.querySelector('#home');
  return {
    intro: h.dataset.intro,
    scrollY: Math.round(window.scrollY),
    headline: Number(getComputedStyle(document.getElementById('hero-title').parentElement).opacity).toFixed(2),
  };
});

const t0 = Date.now();
await stroke();
console.log('after the stroke (' + (Date.now() - t0) + ' ms):', JSON.stringify(await snap()));
await new Promise((r) => setTimeout(r, 3500));
console.log('after it settles:', JSON.stringify(await snap()));
await stroke();
await new Promise((r) => setTimeout(r, 1500));
const after2 = await snap();
const problemTop = await p.$eval('#problem', (el) => Math.round(el.getBoundingClientRect().top));
console.log('second stroke:', JSON.stringify(after2), '| #problem top', problemTop);
await p.evaluate(() => window.scrollTo(0, 0)); await new Promise((r) => setTimeout(r, 800));
await p.mouse.wheel({ deltaY: 300 }); await new Promise((r) => setTimeout(r, 1200));
console.log('back at top, one small scroll:', JSON.stringify(await snap()));
console.log('errors:', errs.length ? errs : 'none');
await b.close();
