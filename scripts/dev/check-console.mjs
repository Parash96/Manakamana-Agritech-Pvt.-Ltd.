import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader'] });
for (const [url, w] of [['http://localhost:4173/',1440],['http://localhost:4173/ne/',390]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 900 });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => ['error','warning'].includes(m.type()) && errs.push(m.type() + ': ' + m.text()));
  page.on('response', (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } });
  await new Promise(r => setTimeout(r, 1500));
  const info = await page.evaluate(() => ({ mode: document.querySelector('#home')?.dataset.heroMode, lang: document.documentElement.lang, h1: document.querySelector('h1')?.textContent }));
  console.log(url, JSON.stringify(info), errs.length ? '\n  ' + errs.join('\n  ') : 'no errors');
}
await browser.close();
