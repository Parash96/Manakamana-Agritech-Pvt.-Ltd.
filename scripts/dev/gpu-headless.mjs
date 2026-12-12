import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--ignore-gpu-blocklist', '--use-angle=metal', '--enable-gpu-rasterization'] });
const p = await b.newPage(); await p.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 800));
console.log(await p.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl'); const i = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(i.UNMASKED_RENDERER_WEBGL) + ' | hero ' + document.querySelector('#home').dataset.heroMode; }));
await b.close();
