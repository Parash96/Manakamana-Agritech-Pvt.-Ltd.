import { test, expect } from 'vitest';
import { normalizeNepalPhone } from '../chat/phone.js';

test.each([
  ['9801069699', '+9779801069699'],
  ['+977 980-1069699', '+9779801069699'],
  ['00977 9801069699', '+9779801069699'],
  ['977-9801069699', '+9779801069699'],
  ['९८०१०६९६९९', '+9779801069699'],
  [' 984 123 4567 ', '+9779841234567'],
  ['9761234567', '+9779761234567'],
])('accepts mobile %s', (input, out) => {
  expect(normalizeNepalPhone(input)).toBe(out);
});

test('accepts a landline with area code as typed digits', () => {
  expect(normalizeNepalPhone('056-123456')).toBe('056123456');
});

test.each(['', 'abc', '12345', '98010696999999', '9201069699x'])('rejects %s', (input) => {
  expect(normalizeNepalPhone(input)).toBeNull();
});
