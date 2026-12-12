/**
 * Translate a config value.
 * - `{ en, ne }` objects return the requested language, falling back to English.
 * - Plain strings/numbers are returned unchanged.
 * - `{name}` placeholders are filled from `vars`.
 */
export function t(value, lang = 'en', vars) {
  let out = value;
  if (value && typeof value === 'object' && !Array.isArray(value)) out = value[lang] ?? value.en ?? '';
  if (vars && typeof out === 'string') out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return out;
}
