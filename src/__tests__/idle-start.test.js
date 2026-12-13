import { test, expect, vi } from 'vitest';
import { scheduleIdle } from '../hero/idleStart.js';

function fakeWin({ ric = true, ready = 'complete' } = {}) {
  const listeners = {};
  const win = {
    document: { readyState: ready },
    addEventListener: (e, f) => { listeners[e] = f; },
    removeEventListener: (e) => { delete listeners[e]; },
    setTimeout: (f, ms) => { win.timeouts.push({ f, ms }); return win.timeouts.length; },
    clearTimeout: (id) => { if (win.timeouts[id - 1]) win.timeouts[id - 1].f = null; },
    timeouts: [],
    idles: [],
    listeners,
  };
  if (ric) {
    win.requestIdleCallback = (f, o) => { win.idles.push({ f, o }); return win.idles.length; };
    win.cancelIdleCallback = (id) => { if (win.idles[id - 1]) win.idles[id - 1].f = null; };
  }
  return win;
}

test('starts on the first idle moment after load, with a timeout so it never waits long', () => {
  const win = fakeWin();
  const cb = vi.fn();
  scheduleIdle(cb, { win, timeout: 1200 });
  expect(cb).not.toHaveBeenCalled();
  expect(win.idles).toHaveLength(1);
  expect(win.idles[0].o.timeout).toBe(1200);
  win.idles[0].f();
  expect(cb).toHaveBeenCalledTimes(1);
});

test('waits for the load event (the hero photo and h1 paint first) when the page is still loading', () => {
  const win = fakeWin({ ready: 'interactive' });
  const cb = vi.fn();
  scheduleIdle(cb, { win });
  expect(win.idles).toHaveLength(0);
  win.listeners.load();
  expect(win.idles).toHaveLength(1);
  win.idles[0].f();
  expect(cb).toHaveBeenCalledTimes(1);
});

test('falls back to a short timeout where requestIdleCallback is missing (Safari)', () => {
  const win = fakeWin({ ric: false });
  const cb = vi.fn();
  scheduleIdle(cb, { win, fallbackMs: 400 });
  expect(win.timeouts).toHaveLength(1);
  expect(win.timeouts[0].ms).toBe(400);
  win.timeouts[0].f();
  expect(cb).toHaveBeenCalledTimes(1);
});

test('cancel stops a pending start (unmount, or an interaction started it first)', () => {
  const win = fakeWin({ ready: 'loading' });
  const cb = vi.fn();
  const cancel = scheduleIdle(cb, { win });
  cancel();
  expect(win.listeners.load).toBeUndefined();
  const win2 = fakeWin();
  const cancel2 = scheduleIdle(cb, { win: win2 });
  cancel2();
  expect(win2.idles[0].f).toBeNull();
  expect(cb).not.toHaveBeenCalled();
});
