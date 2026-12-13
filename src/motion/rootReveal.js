/**
 * Sequencing for the products section: first the roots grow (about GROW_MS), then the heading,
 * the copy and the ring cards appear over them. Plays once per page load. Reduced motion: the
 * grown roots and the content at once. hurry(): the visitor turns the ring while the roots are
 * still growing, so the content appears now (the wheel is never held back by the reveal).
 */
export const GROW_MS = 1650;

export function createRootReveal({ reduced = false, growMs = GROW_MS, onRoots, onContent, setTimer = (f, ms) => setTimeout(f, ms), clearTimer = (id) => clearTimeout(id) }) {
  let state = 'idle';
  let timer = null;
  const content = (o) => {
    if (state === 'done') return;
    state = 'done';
    if (timer !== null) clearTimer(timer);
    timer = null;
    onContent(o);
  };
  return {
    get state() {
      return state;
    },
    trigger() {
      if (state !== 'idle') return false;
      if (reduced) {
        state = 'roots';
        onRoots({ instant: true });
        content({ instant: true });
        return true;
      }
      state = 'roots';
      onRoots({ instant: false });
      timer = setTimer(() => {
        timer = null;
        content({ instant: false });
      }, growMs);
      return true;
    },
    hurry() {
      if (state === 'roots') content({ instant: false, hurried: true });
    },
    dispose() {
      if (timer !== null) clearTimer(timer);
      timer = null;
      if (state !== 'done') state = 'disposed';
    },
  };
}
