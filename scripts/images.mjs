/**
 * Image pipeline: source photos → responsive WebP in public/img/ + a manifest
 * (src/assets/img-manifest.json) the <Img> component reads.
 *
 * Add or replace a photo:
 *   1. put the original in source-assets/ (any size, JPG/PNG)
 *   2. add/edit its line in SOURCES below (and its alt text in site.config.js → images)
 *   3. npm run images
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public/img');
const MANIFEST = path.join(ROOT, 'src/assets/img-manifest.json');
const WIDTHS = [480, 960, 1600];
// AVIF next to every WebP (smaller at the same look); <Img> offers it first.
const AVIF = true;

// name → { file, crop?: [left, top, width, height] in source px, widths?: override }
const SOURCES = {
  // Our own photos (Facebook page)
  'pack-phosphate': { file: 'facebook/agri-mal-organic-phosphate-1kg.jpg' },
  // Mock-ups made from the phosphate packet photo (bag recoloured, product name changed).
  // Replace with real photos of these packs when they exist.
  'pack-carbon': { file: 'packs/agri-mal-organic-carbon-1kg.jpg' },
  'pack-bonemeal': { file: 'packs/agri-mal-organic-bone-1kg.jpg' },
  'bone-meal': { file: 'facebook/raw-bone-material-1.jpg', crop: [70, 420, 790, 900] },
  'bone-meal-2': { file: 'facebook/raw-bone-material-2.jpg', crop: [70, 520, 790, 800] },
  // Bone meal powder (USDA, public domain): the Bone Meal product card, modal and gallery.
  'bone-meal-powder': { file: 'stock/bone-meal-usda.jpg', crop: [250, 40, 625, 610] },
  'site-aerial': { file: 'facebook/brochure-aerial-site-contacts.jpg', crop: [200, 48, 506, 596] },
  // Licensed stand-ins (Wikimedia Commons, see source-assets/stock/credits.json)
  compost: { file: 'stock/compost.jpg' },
  'hands-soil': { file: 'stock/hands-soil.jpg' },
  // soil-after is also the soil texture the hero's water turns into.
  'soil-after': { file: 'stock/soil-after.jpg' },
  // v2: hero backdrop (also the WebGL water's reflection source), before/after land, bulk card
  'hero-terai': { file: 'stock/hero-terai.jpg', widths: [640, 960, 1600, 2400] },
  'barren-land': { file: 'stock/barren-land.jpg' },
  'fertile-field': { file: 'stock/fertile-field.jpg', crop: [0, 1100, 3648, 1636] },
  'paddy-wide': { file: 'stock/paddy-wide.jpg' },
  'dry-terraces': { file: 'stock/dry-terraces.jpg' },
  paddy: { file: 'stock/paddy.jpg' },
  'paddy-terraces': { file: 'stock/paddy-terraces.jpg' },
  'farmer-field': { file: 'stock/farmer-field.jpg' },
  'vegetable-farm': { file: 'stock/vegetable-farm.jpg' },
  earthworm: { file: 'stock/earthworm.jpg' },
};

fs.mkdirSync(OUT, { recursive: true });
const manifest = {};
for (const [name, { file, crop, widths: own }] of Object.entries(SOURCES)) {
  let base = sharp(path.join(ROOT, 'source-assets', file)).rotate();
  if (crop) base = base.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
  const buf = await base.toBuffer();
  const meta = await sharp(buf).metadata();
  const max = own ? Math.max(...own) : 1600;
  const widths = (own ?? WIDTHS).filter((w) => w <= meta.width);
  if (!widths.length || widths.at(-1) < meta.width) widths.push(Math.min(meta.width, max));
  const uniq = [...new Set(widths)].filter((w) => w <= max);
  for (const w of uniq) {
    await sharp(buf).resize({ width: w }).webp({ quality: 74, effort: 5 }).toFile(path.join(OUT, `${name}-${w}.webp`));
    if (AVIF) await sharp(buf).resize({ width: w }).avif({ quality: 52, effort: 4 }).toFile(path.join(OUT, `${name}-${w}.avif`));
  }
  const lqip = await sharp(buf).resize({ width: 24 }).blur(1).webp({ quality: 40 }).toBuffer();
  manifest[name] = {
    width: meta.width,
    height: meta.height,
    widths: uniq,
    avif: AVIF,
    lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
  };
  console.log(`${name.padEnd(16)} ${meta.width}×${meta.height} → ${uniq.join(', ')}`);
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1));
// Footer photo credits for the licensed stand-ins
const credits = JSON.parse(fs.readFileSync(path.join(ROOT, 'source-assets/stock/credits.json'), 'utf8'))
  .filter((c) => manifest[c.name])
  .map(({ name, by, licence, licenceUrl, page, adapted }) => ({ name, by, licence, licenceUrl, page, ...(adapted ? { adapted } : {}) }));
fs.writeFileSync(path.join(ROOT, 'src/assets/photo-credits.json'), JSON.stringify(credits, null, 1));
const total = fs.readdirSync(OUT).reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
console.log(`manifest: ${Object.keys(manifest).length} images, public/img total ${(total / 1024).toFixed(0)} KB`);
