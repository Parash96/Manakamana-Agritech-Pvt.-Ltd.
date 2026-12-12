// Builds public/og-image.jpg (1200x630): paddy photo, green wash, emblem + headline.
import sharp from 'sharp';
import fs from 'node:fs';
const emblem = fs.readFileSync('src/assets/emblem.svg', 'utf8').replace('color:#1E4D2B', 'color:#F4EDE6');
const font = fs.readFileSync('public/fonts/clash-display-700.woff2').toString('base64');
const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><style>@font-face{font-family:C;src:url(data:font/woff2;base64,${font})}</style>
  <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#143820" stop-opacity=".94"/><stop offset=".75" stop-color="#143820" stop-opacity=".55"/><stop offset="1" stop-color="#143820" stop-opacity=".3"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="80" y="330" font-family="C, Arial Black, sans-serif" font-weight="700" font-size="76" fill="#F4EDE6">Nourish the Soil.</text>
  <text x="80" y="412" font-family="C, Arial Black, sans-serif" font-weight="700" font-size="76" fill="#8ED06A">Naturally.</text>
  <text x="80" y="490" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#F4EDE6" opacity=".9">Organic fertilizers made in Chitwan, Nepal</text>
  <text x="80" y="560" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="26" fill="#F4EDE6" letter-spacing="2">MANAKAMANA AGRITECH</text>
</svg>`);
const em = await sharp(Buffer.from(emblem)).resize(170, 170).png().toBuffer();
await sharp('source-assets/stock/paddy.jpg').resize(1200, 630, { fit: 'cover' })
  .composite([{ input: overlay }, { input: em, left: 80, top: 70 }])
  .jpeg({ quality: 82, mozjpeg: true }).toFile('public/og-image.jpg');
console.log('og-image.jpg', fs.statSync('public/og-image.jpg').size);
