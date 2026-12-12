/**
 * Normalise a Nepal phone number typed in any common shape.
 *  - Mobile (98/97/96 + 8 digits) → "+977XXXXXXXXXX"
 *    accepts +977 / 00977 / 977 prefixes, spaces, dashes, dots, brackets,
 *    and Devanagari digits (०-९).
 *  - Landline with leading 0 and 7–10 digits in total → the digits as typed.
 *  - Anything else → null.
 */
export function normalizeNepalPhone(input) {
  if (typeof input !== 'string') return null;
  // Devanagari digits → ASCII
  let s = input.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966)).trim();
  if (!s) return null;
  // Only separators are allowed besides digits and one leading "+"
  if (!/^\+?[\d\s\-().]+$/.test(s)) return null;
  let digits = s.replace(/\D/g, '');
  if (digits.startsWith('00977')) digits = digits.slice(5);
  else if (digits.startsWith('977') && digits.length === 13) digits = digits.slice(3);
  if (/^9[678]\d{8}$/.test(digits)) return `+977${digits}`;
  if (/^0\d{6,9}$/.test(digits)) return digits;
  return null;
}
