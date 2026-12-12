// Real-browser checks for the final-review fixes (Lenis nested scroll, deep links, context loss, slider focus).
// Usage: node scripts/dev/review-checks.mjs [base-url]
import puppeteer from 'puppeteer-core';

const base = process.argv[2] || 'http://localhost:4173';
const b = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--ignore-gpu-blocklist', '--use-angle=metal', '--window-size=1440,1000'],
});
const errs = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const open = async (vp = { width: 1440, height: 900 }) => {
  const p = await b.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.setViewport(vp);
  return p;
};

// #1 wheel inside the product modal scrolls the panel
let p = await open({ width: 1280, height: 700 });
await p.goto(base + '/', { waitUntil: 'networkidle0' });
await p.mouse.move(50, 50);
await p.evaluate(() => document.querySelector('#products').scrollIntoView());
await sleep(1200);
await (await p.$$('#products button.btn-dark'))[0].click();
await sleep(800);
const box = await (await p.$('[role=dialog]')).boundingBox();
await p.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
const before = await p.$eval('[role=dialog]', (d) => d.scrollTop);
for (let i = 0; i < 6; i++) { await p.mouse.wheel({ deltaY: 300 }); await sleep(120); }
await sleep(500);
console.log('#1 modal wheel scroll:', before, '->', await p.$eval('[role=dialog]', (d) => d.scrollTop));
await p.keyboard.press('Escape');
await sleep(400);

// #2 wheel over the chat history scrolls the history, not the page
await p.evaluate(() => window.dispatchEvent(new CustomEvent('krishi:open', { detail: {} })));
await sleep(600);
for (const q of ['Organic Phosphate', 'For my farm']) {
  await p.evaluate((label) => [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === label)?.click(), q);
  await sleep(2500);
}
const list = await p.$('[data-lenis-prevent][aria-live]');
await p.evaluate((el) => { el.scrollTop = el.scrollHeight; }, list);
const lb = await list.boundingBox();
await p.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2);
const pageY0 = await p.evaluate(() => window.scrollY);
const listY0 = await p.evaluate((el) => el.scrollTop, list);
for (let i = 0; i < 4; i++) { await p.mouse.wheel({ deltaY: -200 }); await sleep(120); }
await sleep(500);
console.log('#2 chat wheel: list', listY0, '->', await p.evaluate((el) => el.scrollTop, list), '| page', pageY0, '->', await p.evaluate(() => window.scrollY));
await p.close();

// #3 deep link lands on its section
p = await open();
await p.goto(base + '/ne/#contact', { waitUntil: 'networkidle0' });
await sleep(1500);
console.log('#3 /ne/#contact: mode', await p.$eval('#home', (h) => h.dataset.heroMode), '| contact top', await p.$eval('#contact', (c) => Math.round(c.getBoundingClientRect().top)));
await p.close();

// #4 context loss mid-intro: static hero, page re-measured, reveals still fire at the bottom
p = await open();
await p.goto(base + '/', { waitUntil: 'networkidle0' });
await p.mouse.move(200, 200);
await p.waitForSelector('#home canvas');
await sleep(800);
await p.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
await sleep(800);
await p.evaluate(() => document.querySelector('#home canvas').getContext('webgl').getExtension('WEBGL_lose_context').loseContext());
await sleep(1500);
const mid = await p.evaluate(() => ({ mode: document.querySelector('#home').dataset.heroMode, y: Math.round(window.scrollY), problemTop: document.getElementById('problem').offsetTop }));
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await sleep(2000);
const ctaOpacity = await p.$eval('#cta-title', (h) => getComputedStyle(h.closest('[class*="wrap"]')).opacity);
console.log('#4 context loss:', JSON.stringify(mid), '| CTA opacity at bottom', ctaOpacity);
await p.close();

// #9 slider focus ring
p = await open();
await p.goto(base + '/', { waitUntil: 'networkidle0' });
await p.focus('#before-after');
await p.keyboard.press('ArrowRight');
console.log('#9 slider focus outline:', await p.$eval('.before-after', (f) => getComputedStyle(f).outlineStyle + ' ' + getComputedStyle(f).outlineWidth));
await p.close();

console.log('errors:', errs.length ? errs : 'none');
await b.close();
