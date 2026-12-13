import { test, expect, vi } from 'vitest';
import { createRootReveal, GROW_MS } from '../motion/rootReveal.js';

test('roots grow first, then the content appears once they have grown', () => {
  vi.useFakeTimers();
  const log = [];
  const r = createRootReveal({ onRoots: (o) => log.push(['roots', o.instant]), onContent: (o) => log.push(['content', o.instant]) });
  expect(r.state).toBe('idle');
  r.trigger();
  expect(log).toEqual([['roots', false]]);
  expect(r.state).toBe('roots');
  vi.advanceTimersByTime(GROW_MS - 10);
  expect(log).toHaveLength(1);
  vi.advanceTimersByTime(20);
  expect(log).toEqual([['roots', false], ['content', false]]);
  expect(r.state).toBe('done');
  vi.useRealTimers();
});

test('growth lasts about 1.4 to 2 seconds', () => {
  expect(GROW_MS).toBeGreaterThanOrEqual(1400);
  expect(GROW_MS).toBeLessThanOrEqual(2000);
});

test('plays once per page load', () => {
  vi.useFakeTimers();
  const onRoots = vi.fn();
  const onContent = vi.fn();
  const r = createRootReveal({ onRoots, onContent });
  expect(r.trigger()).toBe(true);
  vi.advanceTimersByTime(GROW_MS + 10);
  expect(r.trigger()).toBe(false);
  vi.advanceTimersByTime(GROW_MS + 10);
  expect(onRoots).toHaveBeenCalledTimes(1);
  expect(onContent).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('reduced motion: grown roots and the content at once', () => {
  const log = [];
  const r = createRootReveal({ reduced: true, onRoots: (o) => log.push(['roots', o.instant]), onContent: (o) => log.push(['content', o.instant]) });
  r.trigger();
  expect(log).toEqual([['roots', true], ['content', true]]);
  expect(r.state).toBe('done');
});

test('turning the ring while the roots grow shows the content at once (never blocks the wheel)', () => {
  vi.useFakeTimers();
  const onContent = vi.fn();
  const r = createRootReveal({ onRoots: () => {}, onContent });
  r.trigger();
  r.hurry();
  expect(onContent).toHaveBeenCalledTimes(1);
  expect(onContent).toHaveBeenLastCalledWith({ instant: false, hurried: true });
  vi.advanceTimersByTime(GROW_MS * 2);
  expect(onContent).toHaveBeenCalledTimes(1);
  r.hurry();
  expect(onContent).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('dispose cancels a pending content reveal', () => {
  vi.useFakeTimers();
  const onContent = vi.fn();
  const r = createRootReveal({ onRoots: () => {}, onContent });
  r.trigger();
  r.dispose();
  vi.advanceTimersByTime(GROW_MS * 2);
  expect(onContent).not.toHaveBeenCalled();
  vi.useRealTimers();
});
