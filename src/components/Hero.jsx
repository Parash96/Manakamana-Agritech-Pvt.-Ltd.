import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { detectHeroMode } from '../hero/capabilities.js';
import { phaseAt, PHASE_BOUNDS } from '../hero/phases.js';
import { createIntroPlayer, isForwardIntent } from '../hero/introPlayer.js';
import Emblem from './Emblem.jsx';
import Roots from '../hero/Roots.jsx';

// The WebGL intro is loaded only after first paint, and only when it will run.
gsap.registerPlugin(ScrollTrigger);

// useLayoutEffect warns during prerender; the pin only exists in the browser anyway.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const LOGO_END = PHASE_BOUNDS[4];

const WaterCanvas = lazy(() => import('../hero/WaterCanvas.jsx'));

/**
 * Hero: the emblem falls into water, sinks, dissolves and the water turns to
 * soil (spec §6.3). The HTML layer (emblem, kicker, headline) is always in the
 * DOM so crawlers, screen readers and the first paint get real content; the
 * canvas only enhances it.
 *
 * initialMode: 'static' | 'lite' | 'full' | 'pending'. The prerendered page is
 * 'pending' (looks like the water intro, no canvas yet); the browser then picks
 * 'full', 'lite' or 'static' on mount, so there is no soil-to-water flash.
 */
export default function Hero({ initialMode }) {
  const { t } = useLang();
  const h = site.hero;
  // Prerender and first client render agree on 'pending'; the browser decides after hydration.
  const [mode, setMode] = useState(initialMode ?? 'pending');
  const [canvasReady, setCanvasReady] = useState(false);
  // WebGL starts on the visitor's first sign of life (move, touch, key, wheel, scroll).
  // Until then the hero shows still water in CSS, identical to the shader's first frame,
  // so the page is interactive immediately and no GPU work happens for bots.
  const [armed, setArmed] = useState(false);

  const sectionRef = useRef(null);
  const emblemRef = useRef(null);
  const introRef = useRef(null);
  const finalRef = useRef(null);
  const rootsRef = useRef(null);
  const barRef = useRef(null);
  const progressRef = useRef(0);
  const canvasApi = useRef(null);
  const playerRef = useRef(null);
  // idle → waiting/playing → done (mirrored to data-intro for styling and tests)
  const [intro, setIntro] = useState('idle');

  useEffect(() => {
    if (initialMode) return;
    setMode(detectHeroMode());
  }, [initialMode]);

  const animated = mode !== 'static';
  const canvasOn = (mode === 'full' || mode === 'lite') && armed;

  useEffect(() => {
    if (mode !== 'full' && mode !== 'lite') return undefined;
    if (window.scrollY > 0) {
      setArmed(true);
      return undefined;
    }
    const EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'];
    const arm = () => setArmed(true);
    EVENTS.forEach((e) => window.addEventListener(e, arm, { once: true, passive: true }));
    return () => EVENTS.forEach((e) => window.removeEventListener(e, arm));
  }, [mode]);

  // Scroll progress → DOM layers (canvas handles the water itself).
  const onProgress = useCallback((progress) => {
    const p = phaseAt(progress);
    if (introRef.current) introRef.current.style.opacity = String(1 - Math.min(1, p.fall * 1.6));
    if (finalRef.current) {
      finalRef.current.style.opacity = String(p.headline);
      finalRef.current.style.transform = `translateY(${(1 - p.headline) * 28}px)`;
      // Opacity only: the h1 and CTA stay in the accessibility tree at every scroll position.
      finalRef.current.style.pointerEvents = p.headline > 0.5 ? 'auto' : 'none';
    }
    rootsRef.current?.setProgress(p.soil);
    if (barRef.current) {
      const barOpacity = 1 - p.soil * 2;
      barRef.current.style.opacity = String(Math.max(0, barOpacity));
      barRef.current.style.visibility = barOpacity > 0 ? 'visible' : 'hidden';
    }
  }, []);

  // One progress value drives the DOM layers and the water.
  const applyProgress = useCallback(
    (p) => {
      progressRef.current = p;
      onProgress(p);
      canvasApi.current?.setProgress(p);
    },
    [onProgress],
  );

  // Two parts:
  //  1. The logo's exit (fall → splash → sink → dissolve, progress 0 → 0.75) plays
  //     on its own from ONE downward swipe / wheel / key; page scroll is held until
  //     it has finished and the touchpad's momentum has stopped.
  //  2. The rest (soil, roots, headline, 0.75 → 1) follows the scroll as before,
  //     in a pinned hero.
  const stRef = useRef(null);
  const rest = useCallback(() => {
    const s = stRef.current ? stRef.current.progress : 0;
    return LOGO_END + (1 - LOGO_END) * (s < 0.002 ? 0 : s); // ignore sub-pixel scroll noise
  }, []);

  // The pin for part 2. Created on the visitor's first interaction (like the water),
  // not at load: wrapping the hero at load re-paints it and delays the page's first
  // big paint. A layout effect, so GSAP's pin wrapper is removed before React
  // removes the section (otherwise unmounting throws).
  useIsoLayoutEffect(() => {
    if ((mode !== 'full' && mode !== 'lite') || !armed) return undefined;
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: mode === 'full' ? '+=100%' : '+=70%',
      pin: true,
      scrub: 0.6,
      onUpdate: () => {
        if (playerRef.current?.state === 'done') applyProgress(rest());
      },
    });
    stRef.current = st;
    return () => {
      st.kill(true);
      stRef.current = null;
    };
  }, [mode, armed, applyProgress, rest]);

  useEffect(() => {
    if (mode !== 'full' && mode !== 'lite') return undefined;
    const player = createIntroPlayer({
      duration: mode === 'full' ? 2800 : 2300,
      to: LOGO_END,
      onProgress: applyProgress,
      onDone: () => {
        setIntro('done');
        applyProgress(rest());
        window.__lenis?.start();
      },
    });
    playerRef.current = player;
    if (canvasApi.current) player.setReady();
    let touchY = null;
    let waitTimer = null;

    const onInput = (e) => {
      if (e.type === 'touchstart') {
        touchY = e.touches?.[0]?.clientY ?? null;
        return;
      }
      if (player.state === 'done') return;
      if (player.blocking) {
        if (e.cancelable) e.preventDefault();
        player.noteInput();
        return;
      }
      if (window.scrollY > 4) return; // not at the top: nothing to capture
      if (!isForwardIntent(e, touchY)) return;
      if (e.cancelable) e.preventDefault();
      setArmed(true);
      window.__lenis?.stop();
      player.request();
      setIntro(player.state);
      // The water must arrive quickly; if it cannot, show the end state and let go.
      waitTimer = setTimeout(() => {
        if (player.state === 'waiting') {
          player.finish();
          onFallback();
        }
      }, 2500);
    };
    // Reaching the page some other way (menu link, scrollbar): show the end state.
    const onScroll = () => {
      if (player.state === 'idle' && window.scrollY > 4) {
        player.finish();
      }
    };
    const opts = { passive: false, capture: true };
    const EVENTS = ['wheel', 'touchstart', 'touchmove', 'keydown'];
    EVENTS.forEach((ev) => window.addEventListener(ev, onInput, opts));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      EVENTS.forEach((ev) => window.removeEventListener(ev, onInput, opts));
      window.removeEventListener('scroll', onScroll);
      clearTimeout(waitTimer);
      if (player.blocking) window.__lenis?.start();
      player.dispose();
      playerRef.current = null;
    };
    // onFallback is stable; applyProgress is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, applyProgress, rest]);

  const onCanvasReady = useCallback((api) => {
    canvasApi.current = api;
    api.setProgress(progressRef.current);
    setCanvasReady(true);
    playerRef.current?.setReady();
  }, []);

  // WebGL failed or the context was lost: show the static hero. The pin spacer is gone,
  // so recompute every other trigger, and bring a visitor who was inside the old pin
  // range to the first section instead of leaving them somewhere below it.
  const onFallback = useCallback(() => {
    setCanvasReady(false);
    setMode('static');
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const next = document.getElementById('problem');
      if (next && window.scrollY > next.offsetTop) window.scrollTo(0, next.offsetTop);
    });
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      data-hero-mode={mode}
      data-water={animated ? (canvasOn ? 'on' : 'waiting') : 'off'}
      data-canvas-ready={canvasReady ? 'true' : undefined}
      data-intro={animated ? intro : undefined}
      aria-labelledby="hero-title"
      className={`relative isolate flex min-h-[100svh] w-full items-center justify-center overflow-hidden ${
        animated ? 'hero-water' : 'hero-soil text-ground'
      }`}
    >
      {canvasOn && (
        <Suspense fallback={null}>
          <WaterCanvas
            mode={mode}
            sectionRef={sectionRef}
            emblemRef={emblemRef}
            progressRef={progressRef}
            onReady={onCanvasReady}
            onFallback={onFallback}
          />
        </Suspense>
      )}

      {/* Roots grow over the soil at the end of the intro (fully drawn in static mode). */}
      <Roots ref={rootsRef} initial={animated ? 0 : 1} className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 h-[70%] w-full" />

      {/* Intro layer: the emblem above the water + kicker + skip link. */}
      {animated && (
        <div ref={introRef} className="wrap relative z-10 flex flex-col items-center pt-16 text-center">
          <div ref={emblemRef} className="aspect-square w-[min(62vw,24rem)]" style={{ opacity: canvasReady ? 0 : 1 }} data-hero-emblem>
            <Emblem className="h-full w-full" />
          </div>
          <p className="mt-4 text-sm font-medium tracking-wide text-primary uppercase">{t(h.kicker)}</p>
        </div>
      )}

      {/* Final layer: headline over soil. Visible from the start in static mode. */}
      <div
        ref={finalRef}
        className={`wrap z-20 flex flex-col items-center text-center ${animated ? 'pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-0 text-ground' : 'relative py-28'}`}
      >
        {!animated && <Emblem className="mb-8 h-28 w-28 text-ground md:h-36 md:w-36" />}
        <h1 id="hero-title" className="max-w-[14ch] text-[clamp(2.75rem,8vw,6.5rem)] font-bold">
          {t(h.headline)}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-ground/90 md:text-xl">{t(h.subhead)}</p>
        <a href="#products" className="btn btn-primary mt-9">
          {t(h.cta)}
        </a>
      </div>

      {animated && (
        <div ref={barRef} className="absolute inset-x-0 bottom-6 z-30 flex items-center justify-between wrap text-sm text-primary">
          <span className="flex items-center gap-2" aria-hidden="true">
            <ArrowDown className="h-4 w-4 animate-bounce motion-reduce:animate-none" /> {t(h.scrollCue)}
          </span>
          <a href="#problem" onClick={() => playerRef.current?.finish()} className="rounded-full px-4 py-3 font-medium underline-offset-4 hover:underline">
            {t(h.skipIntro)}
          </a>
        </div>
      )}
    </section>
  );
}
