import { test, expect } from 'vitest';
import site from '../config/site.config.js';

// Walk the whole config and collect every {en, ne} pair with its path.
function pairs(node, path = 'site', out = []) {
  if (Array.isArray(node)) node.forEach((v, i) => pairs(v, `${path}[${i}]`, out));
  else if (node && typeof node === 'object') {
    if ('en' in node || 'ne' in node) out.push([path, node]);
    else for (const [k, v] of Object.entries(node)) pairs(v, `${path}.${k}`, out);
  }
  return out;
}

test('every {en,ne} pair in site has non-empty en and ne', () => {
  const found = pairs(site);
  expect(found.length).toBeGreaterThan(50);
  const missing = found.filter(([, v]) => !(typeof v.en === 'string' && v.en.trim() && typeof v.ne === 'string' && v.ne.trim())).map(([p]) => p);
  expect(missing).toEqual([]);
});

test('contact whatsapp is the owner number', () => {
  expect(site.contact.whatsapp).toBe('9779801069699');
  expect(site.contact.phone).toBe('+977 9801069699');
  expect(site.contact.email).toBe('manakamanaagritech@gmail.com');
});

test('products ids are phosphate, carbon, bonemeal', () => {
  expect(site.products.map((p) => p.id)).toEqual(['phosphate', 'carbon', 'bonemeal']);
});

test('testimonials are hidden until real quotes exist', () => {
  expect(site.testimonials.show).toBe(false);
});

test('every shown stat names its source', () => {
  for (const s of site.problem.stats) {
    if (s.value !== null) expect(s.source).toMatch(/^https?:\/\//);
  }
});

test('chat greeting and quick replies are verbatim from the brief', () => {
  expect(site.chat.greeting.en).toBe('Namaste! 🙏 Welcome to Manakamana Agritech. Thank you for your interest in our organic fertilizers. How can we help you today?');
  expect(site.chat.quickReplies.map((q) => q.label.en)).toEqual(['Organic Phosphate', 'Organic Carbon', 'Bone Meal', 'Price / Bulk Order', 'Become a Dealer', 'Talk to a Person']);
});

test('Bone Meal shows a photo of the powder (not the pack mock-up); the gallery drops the raw-bone close-up', async () => {
  const credits = (await import('../assets/photo-credits.json')).default;
  const bone = site.products.find((p) => p.id === 'bonemeal');
  expect(bone.image).toBe('bone-meal-powder');
  expect(bone.imageFit).toBeUndefined();
  expect(site.products.find((p) => p.id === 'carbon').image).toBe('pack-carbon');
  expect(site.gallery.items).toContain('bone-meal-powder');
  expect(site.gallery.items).not.toContain('bone-meal-2');
  expect(site.images['bone-meal-powder'].alt.ne).toBeTruthy();
  expect(credits.find((c) => c.name === 'bone-meal-powder')).toMatchObject({ licence: 'Public domain' });
});
