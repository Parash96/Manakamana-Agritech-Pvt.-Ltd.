import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WaterRenderer } from './WaterRenderer.js';
import { emblemSvgString } from '../components/Emblem.jsx';

gsap.registerPlugin(ScrollTrigger);

/**
 * Mounts the WebGL water intro and pins the hero while the user scrolls
 * through it (scrubbed, reversible). Loaded lazily by <Hero>.
 */
export default function WaterCanvas({ mode, sectionRef, emblemRef, onProgress, onReady, onFallback }) {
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
    renderer.onReady(onReady);

    // Keep the canvas emblem exactly where the HTML emblem sits.
    const measure = () => {
      const s = section.getBoundingClientRect();
      const e = emblemRef.current?.getBoundingClientRect();
      if (e && e.width) renderer.setEmblemRect(e.left - s.left + e.width / 2, e.top - s.top + e.height / 2, e.width / 2, e.height / 2);
      renderer.resize();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: mode === 'full' ? '+=300%' : '+=180%',
      pin: true,
      scrub: 0.6,
      onUpdate: (self) => {
        renderer.setProgress(self.progress);
        onProgress(self.progress);
      },
      onRefresh: (self) => {
        measure();
        renderer.setProgress(self.progress);
        onProgress(self.progress);
      },
    });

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

    // Fonts/images change layout heights → recompute pin distances.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      st.kill(true);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return <canvas ref={canvasRef} aria-hidden="true" className="water-canvas absolute inset-0 -z-10 h-full w-full" />;
}
