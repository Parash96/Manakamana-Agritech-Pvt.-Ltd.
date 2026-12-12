// Screenshots during the single-swipe intro playback.
import puppeteer from 'puppeteer-core';
const [url = 'http://localhost:4173/', out = '.'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--ignore-gpu-blocklist', '--use-angle=metal', '--window-size=1440,1000'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: 'networkidle0' }); await p.mouse.move(700, 400); await new Promise((r) => setTimeout(r, 1500));
await p.mouse.wheel({ deltaY: 80 });
const t0 = Date.now();
for (const ms of [1500, 3400, 4200, 5000, 5600, 6600]) {
  await new Promise((r) => setTimeout(r, Math.max(0, ms - (Date.now() - t0))));
  await p.screenshot({ path: `${out}/swipe-${ms}.png` });
}
await b.close();
