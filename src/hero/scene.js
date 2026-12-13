/**
 * Geometry of the hero photograph (a flooded Terai paddy at sunset) shared by the CSS layout,
 * the WebGL water and the roots overlay. Fractions are of the source photograph.
 */
export const HERO_SCENE = {
  image: 'hero-terai',
  width: 2400,
  height: 1800,
  focus: [0.5, 0.42], // CSS object-position
  waterline: 0.632, // where the far shore meets the water
  sun: [0.508, 0.452],
};

/** The rectangle a w×h image occupies inside a W×H box with object-fit: cover. */
export function coverRect(W, H, w, h, fx = 0.5, fy = 0.5) {
  const s = Math.max(W / w, H / h);
  const dw = w * s;
  const dh = h * s;
  return { ox: (W - dw) * fx, oy: (H - dh) * fy, dw, dh };
}

/** Screen-space scene for a W×H hero: shoreline, perspective horizon, sun, and where the emblem lands. */
export function sceneLayout(W, H, emblemX = W / 2, scene = HERO_SCENE) {
  const cover = coverRect(W, H, scene.width, scene.height, scene.focus[0], scene.focus[1]);
  // On very wide, short screens the shoreline can fall low; keep at least a fifth of the hero as water.
  const waterY = Math.min(cover.oy + scene.waterline * cover.dh, H * 0.8);
  const horizonY = waterY - cover.dh * 0.012;
  // Portrait screens keep the splash higher, clear of the call to action at the bottom.
  const impact = { x: emblemX, y: Math.round(waterY + (H - waterY) * (H > W ? 0.3 : 0.42)) };
  const sun = { x: cover.ox + scene.sun[0] * cover.dw, y: cover.oy + scene.sun[1] * cover.dh };
  return { cover, waterY, horizonY, impact, sun };
}
