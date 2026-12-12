import { test, expect } from 'vitest';
import { heroMode } from '../hero/capabilities.js';

test('reduced motion always gets the static hero', () => {
  expect(heroMode({ reducedMotion: true, webgl: true, isMobile: false })).toBe('static');
});
test('no WebGL gets the static hero', () => {
  expect(heroMode({ reducedMotion: false, webgl: false, isMobile: false })).toBe('static');
});
test('phones get the lite intro', () => {
  expect(heroMode({ reducedMotion: false, webgl: true, isMobile: true })).toBe('lite');
});
test('desktop gets the full intro', () => {
  expect(heroMode({ reducedMotion: false, webgl: true, isMobile: false })).toBe('full');
});
