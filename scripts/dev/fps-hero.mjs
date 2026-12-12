// Dev helper: measure frame rate while scrubbing through the intro.
// Usage: node scripts/dev/fps-hero.mjs <url> [width] [height] [cpuThrottle]
import puppeteer from 'puppeteer-core';
const [url = 'http://localhost:5173/', w = '1440', h = '900', thr = '4'] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: false,
  args: ['--ignore-gpu-blocklist', `--window-size=${w},${+h + 100}`],
});
const page = await browser.newPage();
await page.setViewport({ width: +w, height: +h });
await page.goto(url, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 500));
// WebGL starts on first interaction (Hero.jsx): wiggle the mouse, then wait for the canvas.
await page.mouse.move(200, 200); await page.mouse.move(260, 240);
await page.waitForSelector('#home canvas', { timeout: 10000 });
await new Promise((r) => setTimeout(r, 1500));
console.log('water:', await page.$eval('#home', (el) => el.dataset.water + ' / ' + el.dataset.heroMode));
const cdp = await page.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
const res = await page.evaluate(async (dist) => {
  const gl = document.querySelector('#home canvas')?.getContext('webgl');
  const renderer = gl ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER) : 'none';
  const times = [];
  let last = performance.now();
  let y = 0;
  await new Promise((done) => {
    function f(now) {
      times.push(now - last); last = now;
      y += dist / 240; window.scrollTo(0, y);
      if (y < dist) requestAnimationFrame(f); else done();
    }
    requestAnimationFrame(f);
  });
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  return { renderer, frames: times.length, avgFps: +(1000 / avg).toFixed(1), p95ms: +times[Math.floor(times.length * 0.95)].toFixed(1) };
}, 3 * +h);
console.log(JSON.stringify(res));
await browser.close();
