import puppeteer from 'puppeteer-core';
const [url, expr] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage(); await p.goto(url, { waitUntil: 'networkidle0' });
console.log(await p.evaluate(expr)); await b.close();
