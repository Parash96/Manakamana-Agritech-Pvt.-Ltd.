/**
 * Plays the logo's exit (fall → splash → sink → dissolve) once, on its own
 * clock, from a single swipe.
 *
 * It used to follow scroll distance, so a laptop touchpad needed several
 * strokes to get the logo through the water. Now one downward gesture plays it
 * from 0 to `to` (the end of the dissolve) while page scrolling is held, and
 * scrolling is released only once the animation is over AND the touchpad's
 * momentum events have stopped, so the same stroke cannot run on into the
 * next part. What follows (soil, roots, headline) stays scroll-driven.
 *
 * States: idle → (request) → waiting (water not ready yet) → playing → done.
 * `blocking` is true while waiting or playing: the hero swallows scroll input.
 */

const SCROLL_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End']);
const TYPING = /^(INPUT|TEXTAREA|SELECT)$/;

/** Does this event ask to move down the page? */
export function isForwardIntent(e, touchStartY = null) {
  switch (e.type) {
    case 'wheel':
      return e.deltaY > 0 && Math.abs(e.deltaY) >= Math.abs(e.deltaX || 0);
    case 'keydown': {
      const t = e.target || {};
      if (TYPING.test(t.tagName || '') || t.isContentEditable) return false;
      if (e.key === ' ' && e.shiftKey) return false;
      return SCROLL_KEYS.has(e.key);
    }
    case 'touchmove':
      return touchStartY !== null && touchStartY - (e.touches?.[0]?.clientY ?? touchStartY) > 8;
    default:
      return false;
  }
}

// Gentle start and landing; the phase boundaries in phases.js still apply.
const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

export function createIntroPlayer({
  duration,
  to = 1,
  quietMs = 300,
  onProgress,
  onDone = () => {},
  now = () => performance.now(),
  raf = (fn) => requestAnimationFrame(fn),
  caf = (id) => cancelAnimationFrame(id),
}) {
  let state = 'idle';
  let ready = false;
  let start = 0;
  let lastInput = -Infinity;
  let frame = null;

  const finishNow = () => {
    state = 'done';
    frame = null;
    onDone();
  };

  const tick = () => {
    const t = Math.min(1, (now() - start) / duration);
    onProgress(t >= 1 ? to : ease(t) * to);
    if (t >= 1 && now() - lastInput >= quietMs) {
      finishNow();
      return;
    }
    frame = raf(tick);
  };

  const play = () => {
    state = 'playing';
    start = now();
    onProgress(0);
    frame = raf(tick);
  };

  return {
    get state() { return state; },
    get blocking() { return state === 'waiting' || state === 'playing'; },
    /** A forward gesture arrived. */
    request() {
      if (state !== 'idle') return;
      lastInput = now();
      if (ready) play();
      else state = 'waiting';
    },
    /** The water (WebGL) is drawn and can follow progress. */
    setReady() {
      ready = true;
      if (state === 'waiting') play();
    },
    /** Any scroll input swallowed while blocking (keeps the hold until momentum stops). */
    noteInput() {
      lastInput = now();
    },
    /** Skip to the end state (Skip intro, fallback, deep link). */
    finish() {
      if (frame !== null) caf(frame);
      if (state === 'done') return;
      onProgress(to);
      finishNow();
    },
    dispose() {
      if (frame !== null) caf(frame);
      frame = null;
    },
  };
}
