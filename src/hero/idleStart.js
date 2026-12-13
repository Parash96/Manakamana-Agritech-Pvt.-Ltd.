/**
 * Run `cb` once the page has loaded and the main thread is idle, so heavy work (the WebGL water)
 * starts right after the first paint without competing with the hero photo and h1 (the LCP).
 * Returns a cancel function.
 */
export function scheduleIdle(cb, { win = typeof window !== 'undefined' ? window : undefined, timeout = 1500, fallbackMs = 500 } = {}) {
  if (!win) return () => {};
  let idleId = 0;
  let timerId = 0;
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    cb();
  };
  const queue = () => {
    if (win.requestIdleCallback) idleId = win.requestIdleCallback(run, { timeout });
    else timerId = win.setTimeout(run, fallbackMs);
  };
  const onLoad = () => queue();
  if (win.document?.readyState === 'complete') queue();
  else win.addEventListener('load', onLoad, { once: true });
  return () => {
    done = true;
    win.removeEventListener('load', onLoad);
    if (idleId && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
    if (timerId) win.clearTimeout(timerId);
  };
}
