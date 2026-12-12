// Real-browser checks: reduced motion, resize/rotate during the intro,
// keyboard through skip link, menu, product modal and chat.
// Usage: node scripts/dev/manual-checks.mjs [url]
import puppeteer from 'puppeteer-core';

const url = process.argv[2] || 'http://localhost:4173/';
const b = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--ignore-gpu-blocklist', '--use-angle=metal', '--window-size=1440,1000'],
});
const errs = [];
const open = async (vp) => {
  const p = await b.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.setViewport(vp);
  return p;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Reduced motion: static hero, headline visible, no canvas
let p = await open({ width: 1440, height: 900 });
await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await p.goto(url, { waitUntil: 'networkidle0' });
await p.mouse.move(100, 100);
await sleep(800);
console.log('reduced motion:', await p.evaluate(() => [
  document.querySelector('#home').dataset.heroMode,
  'canvas=' + !!document.querySelector('#home canvas'),
  'h1 ' + getComputedStyle(document.querySelector('#hero-title')).visibility,
].join(' ')));
await p.close();

// 2. Resize and rotate mid-intro: pin recalculates, the page still reaches the footer
p = await open({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: 'networkidle0' });
await p.mouse.move(200, 200);
await p.waitForSelector('#home canvas');
await sleep(600);
await p.evaluate(() => window.scrollTo(0, window.innerHeight * 1.2));
await sleep(500);
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await sleep(800);
await p.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true });
await sleep(800);
await p.setViewport({ width: 1024, height: 768 });
await sleep(800);
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await sleep(1200);
console.log('resize mid-intro: reached footer =', await p.evaluate(() => document.querySelector('footer').getBoundingClientRect().top < window.innerHeight));
await p.close();

// 3. Keyboard
p = await open({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: 'networkidle0' });
await p.keyboard.press('Tab');
console.log('first tab stop:', await p.evaluate(() => document.activeElement.textContent.trim()));

await p.focus('[aria-controls="site-menu"]');
await p.keyboard.press('Enter');
await sleep(500);
const inMenu = await p.evaluate(() => !!document.activeElement.closest('#site-menu'));
await p.keyboard.press('Escape');
await sleep(300);
console.log('menu: focus moved in =', inMenu, '| Esc returned focus =',
  await p.evaluate(() => document.activeElement.getAttribute('aria-controls') === 'site-menu'));

await p.evaluate(() => document.querySelector('#products').scrollIntoView());
await sleep(800);
const details = (await p.$$('#products button.btn-dark'))[0];
await details.focus();
await p.keyboard.press('Enter');
await sleep(600);
const dlg = await p.evaluate(() => document.querySelector('[role=dialog]')?.getAttribute('aria-labelledby'));
await p.keyboard.press('Escape');
await sleep(300);
console.log('product modal:', dlg, '| Esc returned focus =',
  await p.evaluate(() => document.activeElement.classList.contains('btn-dark')));

const inquire = (await p.$$('#products button.btn-primary'))[1];
await inquire.focus();
await p.keyboard.press('Enter');
await sleep(1800);
console.log('chat from Inquire:', await p.evaluate(() => {
  const d = [...document.querySelectorAll('[role=dialog]')].find((x) => /Krishi/i.test((x.getAttribute('aria-label') || '') + x.textContent));
  return d ? d.textContent.replace(/\s+/g, ' ').slice(0, 140) : 'not open';
}));
await p.close();

console.log('errors:', errs.length ? errs : 'none');
await b.close();
