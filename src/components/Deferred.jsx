import { Suspense, useEffect, useState } from 'react';

/**
 * Renders `children` only in the browser, after hydration and the first idle moment, so code
 * that has nothing to show at first paint (background layer, cursor) stays out of the critical
 * path. Pair with React.lazy to keep it out of the main bundle too.
 */
export default function Deferred({ children }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const go = () => setOn(true);
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(go, { timeout: 2500 });
      return () => window.cancelIdleCallback?.(id);
    }
    const t = setTimeout(go, 600);
    return () => clearTimeout(t);
  }, []);
  return on ? <Suspense fallback={null}>{children}</Suspense> : null;
}
