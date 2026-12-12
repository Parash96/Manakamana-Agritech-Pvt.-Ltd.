import { useEffect, useRef } from 'react';
import { WaterRenderer } from './WaterRenderer.js';
import { emblemSvgString } from '../components/Emblem.jsx';

/**
 * Mounts the WebGL water. <Hero> drives it: it plays the intro on its own clock
 * from a single swipe (see introPlayer.js) and passes progress through the API
 * given to onReady. Loaded lazily by <Hero>.
 */
export default function WaterCanvas({ mode, sectionRef, emblemRef, progressRef, onReady, onFallback }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    let renderer;
    try {
      renderer = new WaterRenderer(canvas, { mode, emblemSvg: emblemSvgString });
    } catch (err) {
      console.warn('[hero] WebGL intro unavailable, showing static hero:', err);
      onFallback();
      return undefined;
    }
    renderer.onContextLost(onFallback);
    renderer.onReady(() => {
      renderer.setProgress(progressRef.current);
      onReady({ setProgress: (p) => renderer.setProgress(p) });
    });

    // Keep the canvas emblem exactly where the HTML emblem sits.
    const measure = () => {
      const s = section.getBoundingClientRect();
      const e = emblemRef.current?.getBoundingClientRect();
      if (e && e.width) renderer.setEmblemRect(e.left - s.left + e.width / 2, e.top - s.top + e.height / 2, e.width / 2, e.height / 2);
      renderer.resize();
      renderer.setProgress(progressRef.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);

    // Only animate while the hero is on screen and the tab is visible.
    let onScreen = true;
    const sync = () => (onScreen && !document.hidden ? renderer.start() : renderer.stop());
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(section);
    document.addEventListener('visibilitychange', sync);
    sync();

    // Fonts change the emblem's box → re-measure.
    document.fonts?.ready.then(measure);

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return <canvas ref={canvasRef} aria-hidden="true" className="water-canvas absolute inset-0 -z-10 h-full w-full" />;
}
