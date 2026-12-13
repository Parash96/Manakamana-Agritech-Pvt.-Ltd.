import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { growRoots, visibleFraction } from '../motion/rootGrowth.js';
import { GROW_MS } from '../motion/rootReveal.js';

const SEED = 20240611;
// soil-and-warm-light palette for the dark green section: shadowed edge, body, lit ridge
const EDGE = 'rgba(18, 12, 6, 0.55)';
const BODY = ['#B9895A', '#A87A4E', '#C79C6E', '#D8B488'];
const RIDGE = 'rgba(246, 222, 178, 0.55)';
const TIP = 'rgba(255, 236, 200, 0.9)';

/**
 * The root system behind the product ring (Canvas 2D). grow() draws it growing over GROW_MS,
 * the tips leading; show() draws it grown at once (reduced motion). Afterwards it stays as a
 * faint, slowly swaying backdrop (CSS on .roots-backdrop).
 *
 * Drawing is incremental: each frame adds only the newly grown segments to the base canvas;
 * a second small canvas carries the bright growing tips and is cleared every frame.
 */
const RootsBackdrop = forwardRef(function RootsBackdrop({ className = '' }, ref) {
  const wrap = useRef(null);
  const baseRef = useRef(null);
  const tipsRef = useRef(null);
  const st = useRef({ geo: null, drawn: null, t: 0, raf: 0, w: 0, h: 0, dpr: 1, playing: false, grown: false });

  const setup = () => {
    const el = wrap.current;
    const base = baseRef.current;
    const tips = tipsRef.current;
    if (!el || !base || !tips) return false;
    const s = st.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    const small = w < 768;
    s.dpr = Math.min(window.devicePixelRatio || 1, small || coarse ? 1.25 : 1.5);
    s.w = w;
    s.h = h;
    for (const c of [base, tips]) {
      c.width = Math.round(w * s.dpr);
      c.height = Math.round(h * s.dpr);
    }
    s.geo = growRoots({ seed: SEED, width: w, height: h, quality: small ? 'low' : 'high' });
    s.drawn = s.geo.roots.map(() => 0); // segments drawn per root
    s.hairsDrawn = 0;
    s.hairOrder = [...s.geo.hairs].sort((a, b) => a.t - b.t);
    base.getContext('2d').clearRect(0, 0, base.width, base.height);
    return true;
  };

  // Draw newly visible segments of every root up to growth time t.
  const drawTo = (t) => {
    const s = st.current;
    const g = baseRef.current.getContext('2d');
    g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const { roots } = s.geo;
    for (let k = 0; k < roots.length; k++) {
      const r = roots[k];
      const n = r.points.length - 1;
      const upto = Math.floor(visibleFraction(r, t) * n);
      if (upto <= s.drawn[k]) continue;
      const body = BODY[(r.depth + k) % BODY.length];
      for (let i = s.drawn[k]; i < upto; i++) {
        const [x0, y0] = r.points[i];
        const [x1, y1] = r.points[i + 1];
        const w = (r.widths[i] + r.widths[i + 1]) / 2;
        // thickness shading: a dark edge, the body, a lit ridge offset to the upper left
        g.strokeStyle = EDGE;
        g.lineWidth = w + 1.1;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
        g.strokeStyle = body;
        g.lineWidth = w;
        g.stroke();
        if (w > 1.3) {
          const o = w * 0.22;
          g.strokeStyle = RIDGE;
          g.lineWidth = Math.max(0.5, w * 0.3);
          g.beginPath();
          g.moveTo(x0 - o, y0 - o * 0.6);
          g.lineTo(x1 - o, y1 - o * 0.6);
          g.stroke();
        }
      }
      s.drawn[k] = upto;
    }
    // root hairs as they come
    g.strokeStyle = 'rgba(226, 196, 150, 0.32)';
    const hairs = s.hairOrder;
    while (s.hairsDrawn < hairs.length && hairs[s.hairsDrawn].t <= t) {
      const hr = hairs[s.hairsDrawn++];
      g.lineWidth = hr.w;
      g.beginPath();
      g.moveTo(hr.x, hr.y);
      g.quadraticCurveTo(hr.x + Math.cos(hr.angle) * hr.len * 0.6, hr.y + Math.sin(hr.angle) * hr.len * 0.6 + 0.4, hr.x + Math.cos(hr.angle) * hr.len, hr.y + Math.sin(hr.angle) * hr.len + 0.9);
      g.stroke();
    }
  };

  const drawTips = (t) => {
    const s = st.current;
    const c = tipsRef.current;
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    if (t >= 1) return;
    g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    g.fillStyle = TIP;
    for (const r of s.geo.roots) {
      const f = visibleFraction(r, t);
      if (f <= 0 || f >= 1) continue;
      const pos = f * (r.points.length - 1);
      const i = Math.floor(pos);
      const [x0, y0] = r.points[i];
      const [x1, y1] = r.points[Math.min(i + 1, r.points.length - 1)];
      const u = pos - i;
      const w = r.widths[i];
      g.globalAlpha = 0.35 + 0.4 * (1 - r.depth / 3);
      g.beginPath();
      g.arc(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, Math.max(0.8, w * 0.6), 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  };

  const finish = () => {
    const s = st.current;
    s.playing = false;
    s.grown = true;
    cancelAnimationFrame(s.raf);
    drawTo(1);
    drawTips(1);
    wrap.current?.setAttribute('data-state', 'grown');
  };

  useImperativeHandle(ref, () => ({
    grow() {
      const s = st.current;
      if (s.playing || s.grown) return;
      if (!s.geo && !setup()) return;
      s.playing = true;
      wrap.current?.setAttribute('data-state', 'growing');
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / GROW_MS);
        s.t = t;
        drawTo(t);
        drawTips(t);
        if (t < 1) s.raf = requestAnimationFrame(tick);
        else finish();
      };
      s.raf = requestAnimationFrame(tick);
    },
    show() {
      const s = st.current;
      if (!s.geo && !setup()) return;
      finish();
    },
  }));

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    let last = 0;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (!st.current.geo || Math.abs(w - last) < 2) {
        last = w;
        return;
      }
      last = w;
      clearTimeout(timer);
      // a new size grows a new system; draw it at the growth reached so far
      timer = setTimeout(() => {
        const s = st.current;
        const t = s.grown ? 1 : s.t;
        if (!setup()) return;
        drawTo(t);
        drawTips(t);
      }, 150);
    });
    last = el.clientWidth;
    ro.observe(el);
    const s = st.current;
    return () => {
      ro.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(s.raf);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className={`roots-backdrop ${className}`} data-state="idle">
      <div className="roots-sway">
        <canvas ref={baseRef} className="roots-canvas" />
        <canvas ref={tipsRef} className="roots-canvas" />
      </div>
    </div>
  );
});

export default RootsBackdrop;
