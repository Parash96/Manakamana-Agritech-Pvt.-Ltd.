/**
 * Lets a section ask the site-wide background (Ambient.jsx) for more particles while it is on
 * screen; the product ring uses "rich". `null` hands control back to the page default.
 */
let override = null;
const listeners = new Set();

export function setAmbientLevel(level) {
  if (level === override) return;
  override = level;
  for (const l of listeners) l(level);
}

export function getAmbientLevel() {
  return override;
}

export function onAmbientLevel(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}
