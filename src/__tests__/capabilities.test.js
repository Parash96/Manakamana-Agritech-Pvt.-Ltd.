import { test, expect } from 'vitest';
import { heroMode, isSoftwareRenderer, glIsSoftware } from '../hero/capabilities.js';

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

test('Chrome-like masked RENDERER falls back to the extension and detects SwiftShader', () => {
  const gl = {
    RENDERER: 1, getParameter: (k) => (k === 1 ? 'WebKit WebGL' : 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'),
    getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 2 }),
  };
  expect(glIsSoftware(gl)).toBe(true);
});
test('Firefox-like real RENDERER is used without touching the extension', () => {
  const gl = { RENDERER: 1, getParameter: () => 'Apple M1', getExtension: () => { throw new Error('should not be called'); } };
  expect(glIsSoftware(gl)).toBe(false);
});
test('Firefox-like software RENDERER is detected directly', () => {
  const gl = { RENDERER: 1, getParameter: () => 'llvmpipe (LLVM 15)', getExtension: () => { throw new Error('no'); } };
  expect(glIsSoftware(gl)).toBe(true);
});
