import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import site from '../config/site.config.js';
import { useLang } from '../i18n/I18nProvider.jsx';
import { cardPose, easeTurn } from '../motion/ring.js';
import { createWheelStepper, swipeStep, TURN_MS } from '../motion/ringGesture.js';
import { setAmbientLevel } from '../motion/ambientBus.js';
import { motionEnv } from '../motion/cursorGate.js';
import { createRootReveal } from '../motion/rootReveal.js';
import RootsBackdrop from './RootsBackdrop.jsx';
import Img from '../components/Img.jsx';
import AddToCart from '../cart/AddToCart.jsx';
// The modal (and its table and add-to-cart) loads on first open.
const ProductModal = lazy(() => import('./ProductModal.jsx'));

/** Degrees between neighbouring cards: a small ring keeps its side cards facing the viewer. */
const STEP = (n) => (n <= 4 ? 60 : n <= 6 ? 48 : 360 / n);

/**
 * Products, directly below the hero: the product types on a 3D ring of cards (adapted from the
 * Flora Farm CategoryRing). Each card: photo, name, one-line benefit, View details (the product
 * modal) and Add to cart; a last card for bulk and institutional orders links to contact.
 *
 * - Server HTML, no JS and reduced motion: a plain grid of the same cards.
 * - Ring: with the pointer over the section, each wheel gesture (a notch, or one touchpad stroke
 *   with its inertia) turns exactly one card; past the last (or before the first) the wheel is
 *   released and the page scrolls on. Touch: a horizontal swipe turns one card. ←/→ turn it, and
 *   Tab into a card brings it to the front. Clicking a side card turns to it.
 * - Screen readers get the cards as a normal list.
 */
export default function ProductRing() {
  const { t } = useLang();
  const s = site.productsSection;
  const cards = [...site.products.map((p) => ({ kind: 'product', id: p.id, product: p })), { kind: 'bulk', id: s.bulk.id }];
  const n = cards.length;
  const [mode, setMode] = useState('static');
  const [active, setActive] = useState(0);
  const [openId, setOpenId] = useState(null);
  const section = useRef(null);
  const cardEls = useRef([]);
  const index = useRef(0);
  const pos = useRef(0);
  const turnRef = useRef(() => {});
  const dockRef = useRef(() => {});
  const pressing = useRef(false);
  const rootsRef = useRef(null);
  const revealRef = useRef(null);
  // undefined on the server (content visible); then pending → roots → shown, once per load
  const [reveal, setReveal] = useState(undefined);

  useEffect(() => {
    if (!motionEnv().reduced) setMode('ring');
  }, []);

  // Roots first, then the heading, the copy and the cards over them (rootReveal.js).
  useEffect(() => {
    const root = section.current;
    if (!root) return undefined;
    const { reduced } = motionEnv();
    const seq = createRootReveal({
      reduced,
      onRoots: ({ instant }) => {
        if (instant) rootsRef.current?.show();
        else rootsRef.current?.grow();
        setReveal(instant ? 'shown' : 'roots');
      },
      onContent: () => setReveal('shown'),
    });
    revealRef.current = seq;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      seq.trigger();
      return () => seq.dispose();
    }
    setReveal('pending');
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      seq.trigger();
    }, { threshold: 0.3 });
    io.observe(root);
    return () => {
      io.disconnect();
      seq.dispose();
    };
  }, []);

  useEffect(() => {
    if (mode !== 'ring') return undefined;
    const root = section.current;
    if (!root) return undefined;
    let raf = 0;
    const step = STEP(n);

    const render = (p) => {
      const mobile = window.innerWidth < 768;
      const cw = cardEls.current[0]?.offsetWidth ?? 400;
      const radius = cw * (mobile ? 0.82 : 0.95);
      for (let i = 0; i < n; i++) {
        const el = cardEls.current[i];
        if (!el) continue;
        const pose = cardPose(i, p, n, step);
        const a = (pose.angle * Math.PI) / 180;
        const x = Math.sin(a) * radius;
        const z = (Math.cos(a) - 1) * radius;
        el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${(pose.angle * 0.6).toFixed(2)}deg)`;
        el.style.opacity = pose.opacity.toFixed(3);
        el.style.zIndex = String(pose.z);
        el.style.pointerEvents = pose.opacity < 0.2 ? 'none' : '';
        const veil = el.querySelector('[data-veil]');
        if (veil) veil.style.opacity = pose.shade.toFixed(3);
        el.dataset.front = Math.abs(pose.angle) < step / 2 ? '1' : '0';
      }
    };

    const turn = (i) => {
      // turning the ring while the roots grow shows the cards at once
      revealRef.current?.hurry();
      const to = Math.min(n - 1, Math.max(0, i));
      index.current = to;
      setActive(to);
      cancelAnimationFrame(raf);
      const from = pos.current;
      if (from === to) return render(to);
      const t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / TURN_MS);
        pos.current = from + (to - from) * easeTurn(k);
        render(pos.current);
        root.classList.toggle('is-turning', k < 1);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return undefined;
    };
    turnRef.current = turn;

    const dock = (immediate = false) => {
      const top = window.scrollY + root.getBoundingClientRect().top;
      const lenis = window.__lenis;
      if (lenis) lenis.scrollTo(top, immediate ? { immediate: true, force: true } : { duration: TURN_MS / 1000, force: true });
      else window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
    };
    dockRef.current = dock;

    const stepper = createWheelStepper();
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      if (e.target instanceof Element && e.target.closest('select')) return;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const d = stepper.feed(
        { t: e.timeStamp, dx: e.deltaX, dy: e.deltaY, line: e.deltaMode !== 0 },
        { index: index.current, n, engaged: Math.abs(rect.top) < vh * 0.6, offset: rect.top },
      );
      if (!d.capture) return;
      e.preventDefault();
      e.stopPropagation();
      if (d.action === 'step') turn(index.current + d.dir);
      else if (d.action === 'dock') dock();
    };
    root.addEventListener('wheel', onWheel, { passive: false });

    let touch = null;
    const onTouchStart = (e) => {
      const tt = e.touches[0];
      touch = e.touches.length === 1 && tt ? { x: tt.clientX, y: tt.clientY } : null;
    };
    const onTouchEnd = (e) => {
      const tt = e.changedTouches[0];
      if (!touch || !tt) return;
      const sStep = swipeStep(tt.clientX - touch.x, tt.clientY - touch.y);
      touch = null;
      const next = index.current + sStep;
      if (sStep !== 0 && next >= 0 && next < n) turn(next);
    };
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchend', onTouchEnd, { passive: true });

    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      const on = !!entry?.isIntersecting;
      root.classList.toggle('is-live', on);
      setAmbientLevel(on ? 'rich' : null);
    }, { threshold: 0.5 });
    io?.observe(root);

    const onResize = () => render(pos.current);
    window.addEventListener('resize', onResize);
    render(pos.current);

    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('touchstart', onTouchStart);
      root.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
      io?.disconnect();
      setAmbientLevel(null);
      root.classList.remove('is-live', 'is-turning');
      turnRef.current = () => {};
      for (const el of cardEls.current) if (el) el.style.cssText = '';
    };
  }, [mode, n]);

  const ring = mode === 'ring';

  // Keyboard focus inside a card brings it round (a mouse press is handled by the click).
  const onCardFocus = (i, e) => {
    if (!ring || pressing.current) return;
    let keyboard = true;
    try {
      keyboard = e.target.matches(':focus-visible');
    } catch {
      /* old engines */
    }
    if (!keyboard) return;
    const stage = section.current?.querySelector('.ring-stage');
    if (stage) {
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
    }
    const top = section.current?.getBoundingClientRect().top ?? 0;
    if (Math.abs(top) > 4) dockRef.current(true);
    if (i !== index.current) turnRef.current(i);
  };
  // A click on a side card turns it to the front first.
  const onCardClick = (i, e) => {
    if (!ring || i === index.current) return;
    e.preventDefault();
    e.stopPropagation();
    turnRef.current(i);
  };
  const onKeyDown = (e) => {
    if (!ring || e.altKey || e.ctrlKey || e.metaKey) return;
    // keys from the product modal (a portal) bubble here through React: not ours
    if (!section.current?.contains(e.target)) return;
    if (e.target instanceof Element && e.target.closest('select, input')) return;
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    const next = index.current + dir;
    if (next < 0 || next >= n) return;
    e.preventDefault();
    turnRef.current(next);
  };

  const current = site.products.find((p) => p.id === openId);

  return (
    <section
      id="products"
      ref={section}
      aria-labelledby="products-title"
      data-mode={mode}
      data-active={cards[active]?.id}
      data-reveal={reveal}
      data-cursor={ring ? 'drag' : undefined}
      className="product-ring relative bg-primary-dark text-ground"
      onKeyDown={onKeyDown}
      onPointerDownCapture={() => {
        pressing.current = true;
      }}
      onPointerUpCapture={() => {
        setTimeout(() => {
          pressing.current = false;
        }, 0);
      }}
    >
      <div className="ring-stage">
        <div aria-hidden="true" className="ring-glow" />
        <RootsBackdrop ref={rootsRef} />
        <div className="ring-layout wrap py-24 md:py-32">
          <div className="ring-intro mb-10 md:mb-14">
            <p className="text-sm font-semibold tracking-[0.14em] text-leaf-light uppercase" style={{ '--d': 0 }}>{t(s.eyebrow)}</p>
            <h2 id="products-title" style={{ '--d': 1 }} className="ring-heading mt-3 text-[clamp(2.1rem,4.4vw,3.6rem)] font-bold text-white">{t(s.heading)}</h2>
            <p className="ring-lead mt-4 max-w-md text-ground/80" style={{ '--d': 2 }}>{t(s.lead)}</p>
            {ring && (
              <>
                <ol aria-hidden="true" className="ring-list" style={{ '--d': 3 }}>
                  {cards.map((c, i) => (
                    <li key={c.id}>
                      <button type="button" tabIndex={-1} data-on={i === active ? '1' : '0'} onClick={() => turnRef.current(i)} className="ring-item">
                        <ArrowRight className="ring-arrow h-4 w-4" />
                        {t(c.kind === 'bulk' ? s.bulk.name : c.product.name)}
                      </button>
                    </li>
                  ))}
                </ol>
                <ol aria-hidden="true" className="ring-dots" style={{ '--d': 3 }}>
                  {cards.map((c, i) => (
                    <li key={c.id}>
                      <button type="button" tabIndex={-1} data-on={i === active ? '1' : '0'} onClick={() => turnRef.current(i)} className="ring-dot" />
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>

          <div className="ring-view">
            <ul aria-label={t(s.listLabel)} className="ring-cards grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {cards.map((c, i) => (
                <li key={c.id} className="ring-cell" onFocus={(e) => onCardFocus(i, e)} onClickCapture={(e) => onCardClick(i, e)}>
                  <article
                    ref={(el) => {
                      cardEls.current[i] = el;
                    }}
                    aria-labelledby={`ring-${c.id}-title`}
                    style={{ '--i': i }}
                    className="ring-card group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface text-ink"
                  >
                    {c.kind === 'product' ? <ProductCard p={c.product} onDetails={() => setOpenId(c.product.id)} /> : <BulkCard />}
                    <div data-veil aria-hidden="true" className="ring-veil pointer-events-none absolute inset-0 bg-[#07170d] opacity-0" />
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {current && (
        <Suspense fallback={null}>
          <ProductModal product={current} onClose={() => setOpenId(null)} />
        </Suspense>
      )}
    </section>
  );
}

function ProductCard({ p, onDetails }) {
  const { t } = useLang();
  const s = site.productsSection;
  return (
    <>
      <div className="ring-photo sheen relative overflow-hidden bg-ground">
        <Img name={p.image} sizes="(min-width: 768px) 30rem, 85vw" className={`product-img h-full w-full ${p.imageFit === 'contain' ? 'bg-[#E6E7E3] object-contain' : 'object-cover'}`} />
      </div>
      <div className="ring-body flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-wide text-soil">{t(p.brandName)}</p>
        <h3 id={`ring-${p.id}-title`} className="mt-1 text-[1.45rem] leading-tight font-semibold text-primary">{t(p.name)}</h3>
        <p className="ring-short mt-1.5 line-clamp-2 text-[0.95rem] text-muted">{t(p.short)}</p>
        <button type="button" onClick={onDetails} className="link-draw mt-2 inline-flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-primary">
          {t(s.viewDetails)}<span className="sr-only">: {t(p.name)}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="mt-auto pt-2">
          <AddToCart product={p} compact />
        </div>
      </div>
    </>
  );
}

function BulkCard() {
  const { t } = useLang();
  const b = site.productsSection.bulk;
  return (
    <>
      <div className="ring-photo ring-photo-tall sheen relative overflow-hidden bg-ground">
        <Img name={b.image} sizes="(min-width: 768px) 30rem, 85vw" className="product-img h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 id={`ring-${b.id}-title`} className="text-[1.45rem] leading-tight font-semibold text-primary">{t(b.name)}</h3>
        <p className="mt-1.5 text-[0.95rem] text-muted">{t(b.short)}</p>
        <a href="#contact" className="btn btn-dark mt-auto self-start">
          {t(b.cta)}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
