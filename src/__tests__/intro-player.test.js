import { test, expect, vi } from 'vitest';
import { createIntroPlayer, isForwardIntent } from '../hero/introPlayer.js';

// A controllable clock + frame loop.
const harness = () => {
  let time = 0;
  let frames = [];
  return {
    now: () => time,
    raf: (fn) => { frames.push(fn); return frames.length; },
    caf: () => { frames = []; },
    advance(ms) {
      const step = 16;
      for (let t = 0; t < ms; t += step) {
        time += step;
        const run = frames; frames = [];
        run.forEach((f) => f(time));
      }
    },
  };
};

test('forward intent: wheel down, scroll keys, swipe up on a touch screen', () => {
  expect(isForwardIntent({ type: 'wheel', deltaY: 12 })).toBe(true);
  expect(isForwardIntent({ type: 'wheel', deltaY: -12 })).toBe(false);
  expect(isForwardIntent({ type: 'wheel', deltaY: 0, deltaX: 30 })).toBe(false);
  for (const key of ['ArrowDown', 'PageDown', ' ', 'End']) expect(isForwardIntent({ type: 'keydown', key, target: {} })).toBe(true);
  expect(isForwardIntent({ type: 'keydown', key: ' ', shiftKey: true, target: {} })).toBe(false);
  expect(isForwardIntent({ type: 'keydown', key: 'ArrowDown', target: { tagName: 'INPUT' } })).toBe(false);
  expect(isForwardIntent({ type: 'keydown', key: 'Tab', target: {} })).toBe(false);
  expect(isForwardIntent({ type: 'touchmove', touches: [{ clientY: 380 }] }, 400)).toBe(true);
  expect(isForwardIntent({ type: 'touchmove', touches: [{ clientY: 420 }] }, 400)).toBe(false);
});

test('one request plays the whole intro from 0 to 1 on its own', () => {
  const h = harness();
  const seen = [];
  const onDone = vi.fn();
  const p = createIntroPlayer({ duration: 3000, quietMs: 300, onProgress: (v) => seen.push(v), onDone, ...h });
  p.setReady();
  p.request();
  expect(p.state).toBe('playing');
  h.advance(1500);
  expect(seen.at(-1)).toBeGreaterThan(0.2);
  expect(seen.at(-1)).toBeLessThan(0.8);
  h.advance(1900);
  expect(seen.at(-1)).toBe(1);
  expect(p.state).toBe('done');
  expect(onDone).toHaveBeenCalledOnce();
  // progress never goes backwards
  expect(seen.every((v, i) => i === 0 || v >= seen[i - 1])).toBe(true);
});

test('waits for the water to be ready before playing', () => {
  const h = harness();
  const onProgress = vi.fn();
  const p = createIntroPlayer({ duration: 3000, onProgress, ...h });
  p.request();
  expect(p.state).toBe('waiting');
  expect(p.blocking).toBe(true);
  h.advance(500);
  expect(onProgress).not.toHaveBeenCalled();
  p.setReady();
  expect(p.state).toBe('playing');
});

test('stays blocking until the touchpad momentum has died down', () => {
  const h = harness();
  const onDone = vi.fn();
  const p = createIntroPlayer({ duration: 1000, quietMs: 300, onProgress: () => {}, onDone, ...h });
  p.setReady();
  p.request();
  // momentum events keep arriving past the end of the animation
  for (let i = 0; i < 80; i++) { h.advance(16); p.noteInput(); }
  expect(p.blocking).toBe(true);
  expect(onDone).not.toHaveBeenCalled();
  h.advance(400);
  expect(p.state).toBe('done');
  expect(p.blocking).toBe(false);
  expect(onDone).toHaveBeenCalledOnce();
});

test('a second request after it is done does nothing; finish() jumps to the end', () => {
  const h = harness();
  const onProgress = vi.fn();
  const p = createIntroPlayer({ duration: 3000, onProgress, ...h });
  p.finish();
  expect(onProgress).toHaveBeenLastCalledWith(1);
  expect(p.state).toBe('done');
  p.request();
  expect(p.state).toBe('done');
});

test('can stop at a given point: the logo exit ends at the dissolve boundary (0.75)', () => {
  const h = harness();
  const seen = [];
  const p = createIntroPlayer({ duration: 1000, quietMs: 0, to: 0.75, onProgress: (v) => seen.push(v), ...h });
  p.setReady();
  p.request();
  h.advance(1200);
  expect(p.state).toBe('done');
  expect(seen.at(-1)).toBe(0.75);
  expect(Math.max(...seen)).toBe(0.75);
});
