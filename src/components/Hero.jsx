import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { detectHeroMode } from '../hero/capabilities.js';
import { phaseAt, INTRO_MS, PHASE_BOUNDS } from '../hero/phases.js';
import { createIntroPlayer, isForwardIntent } from '../hero/introPlayer.js';
import { sceneLayout, HERO_SCENE } from '../hero/scene.js';
import { scheduleIdle } from '../hero/idleStart.js';
import Emblem from './Emblem.jsx';
import Img from './Img.jsx';
import Roots from '../hero/Roots.jsx';

/** After the intro: glide down to the products ring, then normal scrolling takes over. */
function goToProducts() {
  const el = typeof document !== 'undefined' && document.getElementById('products');
  if (!el) return;
  const top = window.scrollY + el.getBoundingClientRect().top;
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(top, { duration: 1.2, force: true });
  else window.scrollTo({ top, behavior: 'smooth' });
}

gsap.registerPlugin(ScrollTrigger);

// The WebGL water is loaded only after first paint, and only when it will run.
const WaterCanvas = lazy(() => import('../hero/WaterCanvas.jsx'));

// Server-side layout defaults (a 1440×900 screen); the browser measures the real one on mount.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Dev only: ?heroslow=0.1 plays the intro ten times slower, for frame-by-frame review.
const SLOW = import.meta.env?.DEV && typeof window !== 'undefined' ? Number(new URLSearchParams(window.location.search).get('heroslow')) || 1 : 1;

/**
 * Hero (v2). First view: a photograph of a flooded Terai paddy at sunset with light shafts and
 * drifting pollen, the company's kicker, headline, one line about what it makes, three quick
 * facts and the main button; the emblem hovers above the water. One downward stroke plays the
 * intro: the emblem falls into the water (real ripples, crown splash, foam, bubbles), sinks and
 * dissolves, the water drains into soil, roots grow, then the closing line appears.
 *
 * initialMode: 'static' | 'lite' | 'full' | 'pending'. The prerendered page is 'pending' (looks
 * like the idle scene, no canvas yet); the browser then picks 'full', 'lite' or 'static'.
 * The photograph and text are real HTML (the LCP); WebGL only enhances them.
 */
export default function Hero({ initialMode }) {
  const { t } = useLang();
  const h = site.hero;
  const [mode, setMode] = useState(initialMode ?? 'pending');
  const [canvasReady, setCanvasReady] = useState(false);
  // WebGL starts right after load + idle (the wind moves the water from the first view), or
  // sooner on the visitor's first sign of life (move, touch, key, wheel, scroll).
  const [armed, setArmed] = useState(false);

  const sectionRef = useRef(null);
  const emblemRef = useRef(null);
  const photoRef = useRef(null);
  const closingRef = useRef(null);
  const rootsRef = useRef(null);
  const barRef = useRef(null);
  const progressRef = useRef(0);
  const canvasApi = useRef(null);
  const playerRef = useRef(null);
  const [intro, setIntro] = useState('idle');

  useEffect(() => {
    if (initialMode) return;
    setMode(detectHeroMode());
  }, [initialMode]);

  const animated = mode !== 'static';
  const canvasOn = (mode === 'full' || mode === 'lite') && armed;
  const duration = (mode === 'full' ? INTRO_MS : Math.round(INTRO_MS * 0.86)) / SLOW;

  // Scene geometry → CSS variables (shoreline, where the emblem hovers and lands, the sun).
  useIsoLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const apply = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H) return;
      const wide = W >= 1024;
      const ex = Math.round(W * (wide ? 0.75 : 0.5));
      const s = sceneLayout(W, H, ex);
      let ey = Math.round(s.waterY * (wide ? 0.6 : 0.8));
      // The closing line is on screen from the start and the emblem drops above it.
      // Wide: just below where the emblem lands, clear of the bottom bar.
      // Narrow: just above the quick facts, with the emblem hovering right above the line.
      const lineH = closingRef.current?.offsetHeight || 0;
      const top = (q) => {
        const n = el.querySelector(q);
        return n ? n.getBoundingClientRect().top - el.getBoundingClientRect().top : null;
      };
      let closing;
      const emblem = emblemRef.current;
      if (wide) {
        delete el.dataset.tight;
        if (emblem) emblem.style.width = '';
        closing = Math.min(s.impact.y + H * 0.035, H - 72 - lineH);
      } else {
        // Short phones have no room for emblem + line + facts: the facts step aside there.
        const tight = el.dataset.tight === 'true';
        const anchor = (tight ? top('.hero-bottom a') : top('.hero-bottom ul')) ?? H * 0.7;
        const aboutEl = el.querySelector('.hero-about');
        const aboutBottom = aboutEl ? aboutEl.getBoundingClientRect().bottom - el.getBoundingClientRect().top : 0;
        closing = anchor - lineH - 12;
        const avail = closing - 6 - (aboutBottom + 8);
        if (!tight && avail < 130) {
          el.dataset.tight = 'true';
          requestAnimationFrame(apply);
          return;
        }
        if (emblem) emblem.style.width = '';
        const full = emblem?.offsetWidth || 0;
        const size = Math.max(88, Math.min(full, avail));
        if (emblem && size < full) emblem.style.width = `${Math.round(size)}px`;
        ey = closing - 6 - size / 2;
      }
      const set = (k, v) => el.style.setProperty(k, `${Math.round(v)}px`);
      set('--water-y', s.waterY);
      set('--emblem-x', ex);
      set('--emblem-y', ey);
      set('--impact-y', s.impact.y);
      set('--closing-y', closing);
      set('--sun-x', s.sun.x);
      set('--sun-y', s.sun.y);
    };
    apply();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(apply);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== 'full' && mode !== 'lite') return undefined;
    if (window.scrollY > 0) {
      setArmed(true);
      return undefined;
    }
    const EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'];
    const arm = () => setArmed(true);
    EVENTS.forEach((e) => window.addEventListener(e, arm, { once: true, passive: true }));
    const cancelIdle = scheduleIdle(arm, { timeout: 1500 });
    return () => {
      cancelIdle();
      EVENTS.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [mode]);

  // Progress → DOM layers (the canvas handles the water itself).
  const onProgress = useCallback((progress) => {
    const p = phaseAt(progress);
    rootsRef.current?.setProgress(p.roots);
    if (barRef.current) {
      const o = 1 - p.soil * 2;
      barRef.current.style.opacity = String(Math.max(0, o));
      barRef.current.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }, []);

  const applyProgress = useCallback(
    (p) => {
      progressRef.current = p;
      onProgress(p);
      canvasApi.current?.setProgress(p);
    },
    [onProgress],
  );

  // ONE downward swipe / wheel / key plays the whole intro on its own clock. Page scroll is
  // held until it has finished and the touchpad's momentum has stopped.
  useEffect(() => {
    if (mode !== 'full' && mode !== 'lite') return undefined;
    // The intro ends when the logo has gone; then the page moves on to the products by itself.
    const to = PHASE_BOUNDS[PHASE_BOUNDS.length - 1];
    let played = false;
    const player = createIntroPlayer({
      duration: duration * to,
      to,
      onProgress: applyProgress,
      onDone: () => {
        setIntro('done');
        window.__lenis?.start();
        if (played) goToProducts();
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
      if (window.scrollY > 4) return;
      if (!isForwardIntent(e, touchY)) return;
      if (e.cancelable) e.preventDefault();
      setArmed(true);
      window.__lenis?.stop();
      played = true;
      player.request();
      setIntro(player.state);
      // The water must arrive quickly; if it cannot, show the end state and let go.
      waitTimer = setTimeout(() => {
        if (player.state === 'waiting') {
          player.finish();
          onFallback();
        }
      }, 3000);
    };
    const onScroll = () => {
      if (player.state === 'idle' && window.scrollY > 4) player.finish();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, applyProgress]);

  const onCanvasReady = useCallback((api) => {
    canvasApi.current = api;
    api.setProgress(progressRef.current);
    setCanvasReady(true);
    playerRef.current?.setReady();
  }, []);

  // WebGL failed or the context was lost: show the static hero and recompute other triggers.
  const onFallback = useCallback(() => {
    setCanvasReady(false);
    setMode('static');
    requestAnimationFrame(() => ScrollTrigger.refresh());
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
      className={`hero relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#1c1a14] text-ground ${animated ? 'hero-water' : 'hero-still'}`}
    >
      {/* The scene: photograph + water + roots drift together, very slowly. */}
      <div className="hero-scene absolute inset-0 z-0">
        <Img
          ref={photoRef}
          name={HERO_SCENE.image}
          priority
          sizes="100vw"
          className="hero-photo absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${HERO_SCENE.focus[0] * 100}% ${HERO_SCENE.focus[1] * 100}%` }}
        />
        {canvasOn && (
          <Suspense fallback={null}>
            <WaterCanvas
              mode={mode}
              sectionRef={sectionRef}
              emblemRef={emblemRef}
              photoRef={photoRef}
              progressRef={progressRef}
              duration={duration * SLOW}
              timeScale={SLOW}
              onReady={onCanvasReady}
              onFallback={onFallback}
            />
          </Suspense>
        )}
        {animated && <Roots ref={rootsRef} initial={0} className="hero-roots pointer-events-none absolute" />}
      </div>
      <div className="hero-rays pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="hero-scrim pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

      {/* First view: what the company is and does. */}
      <div className="hero-copy wrap relative z-10 flex flex-1 flex-col pt-24 pb-24 sm:pt-28 lg:justify-center lg:pt-24 lg:pb-28">
        <div className="max-w-[36rem] lg:max-w-[40rem]" data-enter>
          <p className="hero-kicker text-[0.8rem] font-semibold tracking-[0.14em] text-[#F6D7A6] uppercase sm:text-sm">{t(h.kicker)}</p>
          <h1 id="hero-title" className="mt-3 max-w-[14ch] text-[clamp(2.4rem,6.4vw,5.4rem)] font-bold text-white">
            {t(h.headline)}
          </h1>
          <p className="hero-about mt-4 max-w-[34rem] text-[1.02rem] leading-relaxed text-white/90 sm:mt-5 sm:text-lg">{t(h.about)}</p>
        </div>
        <div className="hero-bottom mt-auto max-w-[40rem] pt-6 lg:mt-7 lg:pt-0" data-enter>
          <ul aria-label={t(h.factsLabel)} className="flex flex-wrap gap-1.5 sm:gap-2">
            {h.facts.map((f) => (
              <li key={f.en} className="hero-fact inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[0.78rem] sm:px-3 sm:py-1.5 font-medium text-white ring-1 ring-white/20 backdrop-blur-sm sm:text-sm">
                <Check className="h-3.5 w-3.5 text-leaf-light" aria-hidden="true" />
                {t(f)}
              </li>
            ))}
          </ul>
          <a href="#products" className="btn btn-primary mt-6 w-full sm:w-auto">
            {t(h.cta)}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* The emblem hovering above the water (handed to the canvas once WebGL is drawing). */}
      <div
        ref={emblemRef}
        className={`hero-emblem absolute z-10 ${animated && !canvasReady ? 'is-hovering' : ''}`}
        style={{ opacity: canvasReady ? 0 : 1 }}
        data-hero-emblem
      >
        <Emblem className="h-full w-full drop-shadow-[0_18px_30px_rgb(0_0_0/0.45)]" />
      </div>

      <p ref={closingRef} className="hero-closing pointer-events-none absolute z-10 w-[min(42rem,92vw)] text-center font-display text-[clamp(0.98rem,1.9vw,1.6rem)] leading-snug font-semibold text-white">
        {t(h.closing)}
      </p>

      {animated && (
        <div ref={barRef} className="hero-bar wrap absolute inset-x-0 bottom-4 z-20 flex items-center justify-between text-sm text-white/90">
          <span className="flex items-center gap-2" aria-hidden="true">
            <ArrowDown className="h-4 w-4 animate-bounce motion-reduce:animate-none" /> {t(h.scrollCue)}
          </span>
          <a href="#products" onClick={() => playerRef.current?.finish()} className="rounded-full px-4 py-3 font-medium underline-offset-4 hover:underline">
            {t(h.skipIntro)}
          </a>
        </div>
      )}
    </section>
  );
}
