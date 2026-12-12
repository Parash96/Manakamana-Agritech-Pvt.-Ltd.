import { test, expect } from 'vitest';
import { formatNumber } from '../i18n/formatNumber.js';

// Must not depend on the runtime's ICU data: Node and Chrome disagree for ne-NP,
// which broke hydration of the prerendered Nepali page.
test('english uses western grouping', () => {
  expect(formatNumber(700000, 'en')).toBe('700,000');
  expect(formatNumber(60, 'en')).toBe('60');
});
test('nepali uses Devanagari digits and lakh grouping', () => {
  expect(formatNumber(700000, 'ne')).toBe('७,००,०००');
  expect(formatNumber(60, 'ne')).toBe('६०');
  expect(formatNumber(1234, 'ne')).toBe('१,२३४');
  expect(formatNumber(0, 'ne')).toBe('०');
});
