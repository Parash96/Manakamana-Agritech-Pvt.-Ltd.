// Reads the renderer's progress after a single swipe (hidden Chrome, real GPU).
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--ignore-gpu-blocklist', '--use-angle=metal'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
await p.goto('http://localhost:4173/', { waitUntil: 'networkidle0' }); await p.mouse.move(700, 400); await new Promise((r) => setTimeout(r, 1500));
await p.mouse.wheel({ deltaY: 80 }); await new Promise((r) => setTimeout(r, 4000));
console.log(await p.evaluate(() => JSON.stringify({ y: scrollY, roots: [...document.querySelectorAll('#home svg path')].slice(0, 1).map((x) => x.style.strokeDashoffset), final: document.getElementById('hero-title').parentElement.style.opacity })));
await b.close();
