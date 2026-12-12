import { test, expect } from 'vitest';
import { heroMode, isSoftwareRenderer } from '../hero/capabilities.js';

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

test('a software-only WebGL (no GPU) gets the static hero', () => {
  expect(heroMode({ reducedMotion: false, webgl: true, softwareGL: true, isMobile: false })).toBe('static');
  expect(heroMode({ reducedMotion: false, webgl: true, softwareGL: true, isMobile: true })).toBe('static');
});

test('recognises software renderers by their renderer string', () => {
  expect(isSoftwareRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)')).toBe(true);
  expect(isSoftwareRenderer('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
  expect(isSoftwareRenderer('Microsoft Basic Render Driver')).toBe(true);
  expect(isSoftwareRenderer('ANGLE (AMD, AMD Radeon Pro 5300M OpenGL Engine, OpenGL 4.1)')).toBe(false);
  expect(isSoftwareRenderer('Apple GPU')).toBe(false);
  expect(isSoftwareRenderer('')).toBe(false);
});
