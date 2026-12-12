// Screenshot the hero before and after WebGL takes over (real GPU, headful).
import puppeteer from 'puppeteer-core';
const [url, out] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: false, args: ['--ignore-gpu-blocklist', '--window-size=1440,1000'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 800));
await p.screenshot({ path: `${out}/handoff-before.png` });
await p.mouse.move(300, 300); await p.waitForSelector('#home canvas'); await new Promise((r) => setTimeout(r, 2000));
await p.screenshot({ path: `${out}/handoff-after.png` });
await b.close();
