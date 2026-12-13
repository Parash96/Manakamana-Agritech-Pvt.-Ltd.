import { useEffect, useRef } from 'react';
import { WaterRenderer } from './WaterRenderer.js';
import { emblemSvgString } from '../components/Emblem.jsx';

const SOIL_URL = '/img/soil-after-960.webp';

/**
 * Mounts the WebGL water over the hero photograph. <Hero> drives it: it plays the intro on its
 * own clock from a single swipe (introPlayer.js) and passes progress through the API given to
 * onReady. Loaded lazily by <Hero> after load + idle (or on the first interaction).
 */
export default function WaterCanvas({ mode, sectionRef, emblemRef, photoRef, progressRef, duration, timeScale = 1, onReady, onFallback }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const photo = photoRef.current;
    // the photograph the browser already chose for this screen (no second download)
    const photoUrl = photo?.currentSrc || photo?.src;
    let renderer;
    try {
      renderer = new WaterRenderer(canvas, { mode, emblemSvg: emblemSvgString, photoUrl, soilUrl: SOIL_URL, duration, timeScale });
    } catch (err) {
      console.warn('[hero] WebGL water unavailable, showing the static hero:', err);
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
      const s = canvas.getBoundingClientRect();
      const e = emblemRef.current?.getBoundingClientRect();
      // the canvas sits in the slowly drifting scene: convert to its own (untransformed) px
      const k = s.width ? canvas.clientWidth / s.width : 1;
      if (e && e.width) renderer.setEmblemRect((e.left - s.left + e.width / 2) * k, (e.top - s.top + e.height / 2) * k, (e.width / 2) * k, (e.height / 2) * k);
      renderer.resize();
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
    document.fonts?.ready.then(measure);

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return <canvas ref={canvasRef} aria-hidden="true" className="water-canvas absolute inset-0 h-full w-full" />;
}
