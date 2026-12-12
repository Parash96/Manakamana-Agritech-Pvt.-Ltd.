/**
 * Builds src/assets/emblem.svg — a vector redraw of the Shree Manakamana Agritech
 * round emblem (source: source-assets/facebook/emblem-profile-720.jpg).
 *
 * Every part is a named layer (data-layer="…") so the hero intro can dissolve
 * them separately. Lettering is converted to outlines (no <text>), so the SVG
 * also works as an <img>/WebGL texture where web fonts can't load.
 *
 * Run: node scripts/build-emblem.mjs
 */
import fs from 'node:fs';
import opentype from 'opentype.js';

const ORANGE = '#F26A21';
const GREEN = '#6DBE45';
const STEM = '#4F9A2F';
const f = (n) => Math.round(n * 10) / 10;

const fontBuf = fs.readFileSync(new URL('../source-assets/fonts/MPLUSRounded1c-ExtraBold.ttf', import.meta.url));
const font = opentype.parse(fontBuf.buffer.slice(fontBuf.byteOffset, fontBuf.byteOffset + fontBuf.byteLength));

// ---------- helpers ----------
function transformPath(cmds, fn) {
  return cmds
    .map((c) => {
      const p = (x, y) => fn(x, y).map(f).join(' ');
      switch (c.type) {
        case 'M': return `M${p(c.x, c.y)}`;
        case 'L': return `L${p(c.x, c.y)}`;
        case 'C': return `C${p(c.x1, c.y1)} ${p(c.x2, c.y2)} ${p(c.x, c.y)}`;
        case 'Q': return `Q${p(c.x1, c.y1)} ${p(c.x, c.y)}`;
        case 'Z': return 'Z';
        default: return '';
      }
    })
    .join('');
}

/** Lay text along a circle (clockwise), centred on angle `mid` (radians). */
function arcText(str, { cx, cy, r, size, mid = -Math.PI / 2, tracking = 0 }) {
  const glyphs = font.stringToGlyphs(str);
  const scale = size / font.unitsPerEm;
  const widths = glyphs.map((g) => g.advanceWidth * scale + tracking);
  const total = widths.reduce((a, b) => a + b, 0) - tracking;
  let s = -total / 2;
  let d = '';
  glyphs.forEach((g, i) => {
    const w = widths[i] - tracking;
    const theta = mid + (s + w / 2) / r; // angle at glyph centre
    const path = g.getPath(-w / 2, 0, size); // glyph centred on x=0, baseline y=0
    const cos = Math.cos(theta + Math.PI / 2);
    const sin = Math.sin(theta + Math.PI / 2);
    const bx = cx + r * Math.cos(theta);
    const by = cy + r * Math.sin(theta);
    d += transformPath(path.commands, (x, y) => [bx + x * cos - y * sin, by + x * sin + y * cos]);
    s += widths[i];
  });
  return d;
}

function straightText(str, { x, y, size }) {
  const w = font.getAdvanceWidth(str, size);
  return transformPath(font.getPath(str, x - w / 2, y, size).commands, (a, b) => [a, b]);
}

/** Quadratic bezier point + tangent. */
function quad(p0, p1, p2, t) {
  const mt = 1 - t;
  const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
  const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
  const dx = 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const len = Math.hypot(dx, dy);
  return { x, y, tx: dx / len, ty: dy / len };
}

/** A pointed leaf from (x,y) in direction angle a, length L, width W. */
function leaf(x, y, a, L, W) {
  const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
  const nx = -Math.sin(a) * W, ny = Math.cos(a) * W;
  const m1x = x + Math.cos(a) * L * 0.45, m1y = y + Math.sin(a) * L * 0.45;
  return `M${f(x)} ${f(y)}Q${f(m1x + nx)} ${f(m1y + ny)} ${f(ex)} ${f(ey)}Q${f(m1x - nx)} ${f(m1y - ny)} ${f(x)} ${f(y)}Z`;
}

/** Wheat/leaf sprig: stem along a quadratic curve with leaf pairs and a tip leaf. */
function sprig({ base, ctrl, tip, pairs, maxL, minL, spread = 0.75, widthRatio = 0.34, stemW = 4 }) {
  let leaves = '';
  for (let i = 0; i < pairs; i++) {
    const t = 0.22 + (i / pairs) * 0.72;
    const p = quad(base, ctrl, tip, t);
    const along = Math.atan2(p.ty, p.tx);
    const L = maxL + (minL - maxL) * (i / (pairs - 1 || 1));
    leaves += leaf(p.x, p.y, along - spread, L, L * widthRatio);
    leaves += leaf(p.x, p.y, along + spread, L, L * widthRatio);
  }
  const end = quad(base, ctrl, tip, 0.98);
  leaves += leaf(end.x, end.y, Math.atan2(end.ty, end.tx), minL * 1.1, minL * 0.36);
  const stem = `<path d="M${base.map(f).join(' ')}Q${ctrl.map(f).join(' ')} ${tip.map(f).join(' ')}" fill="none" stroke="${STEM}" stroke-width="${stemW}" stroke-linecap="round"/>`;
  return `${stem}<path d="${leaves}" fill="${GREEN}"/>`;
}
const mirror = ([x, y]) => [720 - x, y];

// ---------- layers ----------
const CX = 360;

const ring = `<ellipse cx="${CX}" cy="392" rx="256" ry="222" fill="none" stroke="${ORANGE}" stroke-width="5"/>`;

const lettering = arcText('Shree Manakamana Agritech Pvt.Ltd.', { cx: CX, cy: 404, r: 286, size: 66, tracking: 0.5 });

// Pagoda temple (hand-drawn coordinates on the 720 grid)
const temple = [
  // finial
  `<path d="M357 166c-5 6-7 12-7 17h14c0-5-2-11-7-17z" fill="${ORANGE}"/>`,
  // top roof with upturned eaves
  `<path d="M357 182C340 196 320 208 296 216c-5 2-4 7 2 7h118c6 0 7-5 2-7-24-8-44-20-61-34z" fill="${ORANGE}"/>`,
  // upper tier wall
  `<rect x="322" y="223" width="70" height="20" fill="${ORANGE}" opacity="0.85"/>`,
  // lower (big) roof
  `<path d="M357 238C330 256 300 270 262 280c-6 2-5 8 2 8h186c7 0 8-6 2-8-38-10-68-24-95-42z" fill="${ORANGE}"/>`,
  // lower tier band
  `<rect x="312" y="288" width="90" height="12" fill="${ORANGE}" opacity="0.85"/>`,
  // body outline + door + plinth outlines
  `<g fill="none" stroke="${ORANGE}" stroke-width="4.5" stroke-linejoin="round">` +
    `<rect x="316" y="300" width="82" height="62"/>` +
    `<rect x="343" y="326" width="28" height="36"/>` +
    `<rect x="298" y="362" width="118" height="14"/>` +
    `<rect x="268" y="376" width="178" height="28"/>` +
  `</g>`,
].join('');

// Rays from the temple door down to the wheat
const rays = [[262, 520], [318, 540], [357, 545], [398, 540], [452, 520]]
  .map(([x, y]) => `<line x1="357" y1="362" x2="${x}" y2="${y}" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round"/>`)
  .join('');

const wheatLeft =
  sprig({ base: [282, 604], ctrl: [140, 510], tip: [140, 316], pairs: 9, maxL: 62, minL: 30, spread: 0.78, widthRatio: 0.36, stemW: 5 }) +
  sprig({ base: [296, 604], ctrl: [262, 520], tip: [292, 420], pairs: 6, maxL: 38, minL: 20, spread: 0.75, widthRatio: 0.36, stemW: 3.5 });
const wheatRight =
  sprig({ base: mirror([282, 604]), ctrl: mirror([140, 510]), tip: mirror([140, 316]), pairs: 9, maxL: 62, minL: 30, spread: 0.78, widthRatio: 0.36, stemW: 5 }) +
  sprig({ base: mirror([296, 604]), ctrl: mirror([262, 520]), tip: mirror([292, 420]), pairs: 6, maxL: 38, minL: 20, spread: 0.75, widthRatio: 0.36, stemW: 3.5 });
const wheatCentre = [316, 357, 398]
  .map((x) => sprig({ base: [x, 608], ctrl: [x, 560], tip: [x, 492], pairs: 7, maxL: 24, minL: 12, spread: 0.55, widthRatio: 0.36, stemW: 3 }))
  .join('');

const dots = `<circle cx="150" cy="606" r="21" fill="${ORANGE}"/><circle cx="570" cy="606" r="21" fill="${ORANGE}"/>`;
const nepal = straightText('Nepal', { x: CX, y: 672, size: 66 });

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720" width="720" height="720" style="color:#1E4D2B">` +
  `<g data-layer="ring">${ring}</g>` +
  `<g data-layer="text"><path d="${lettering}" fill="currentColor"/></g>` +
  `<g data-layer="temple">${rays}<g transform="translate(357 290) scale(1.12) translate(-357 -290)">${temple}</g></g>` +
  `<g data-layer="wheat-left">${wheatLeft}</g>` +
  `<g data-layer="wheat-centre">${wheatCentre}</g>` +
  `<g data-layer="wheat-right">${wheatRight}</g>` +
  `<g data-layer="dots">${dots}</g>` +
  `<g data-layer="nepal"><path d="${nepal}" fill="currentColor"/></g>` +
  `</svg>`;

fs.writeFileSync(new URL('../src/assets/emblem.svg', import.meta.url), svg);
// Favicon: same drawing, cropped tighter is unnecessary at this detail; keep full.
fs.writeFileSync(new URL('../public/favicon.svg', import.meta.url), svg);
console.log(`emblem.svg written (${(svg.length / 1024).toFixed(1)} KB)`);
