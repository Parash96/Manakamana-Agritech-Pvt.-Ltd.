import { useEffect, useRef, useState } from 'react';
import { canvasDpr, fitToLevel, levelForSection, particleCount, repel, spawnParticle } from './ambientMath.js';
import { getAmbientLevel, onAmbientLevel } from './ambientBus.js';
import { ambientAllowed } from './cursorGate.js';
import { gustAt } from '../hero/wind.js';

/** Farm palette: seed husks, warm pollen, leaf greens, soil specks. */
const COLOURS = {
  seed: ['#B88A4A', '#9C6B35', '#D3A866'],
  pollen: ['#F2C14E', '#FFF1C9'],
  leaf: ['#6DBE45', '#4E9A3A', '#9BCB6B'],
  speck: ['#6B4A2F', '#8A6440'],
};
const SPRITE = 64;

function makeSprites(dpr) {
  const px = Math.round(SPRITE * dpr);
  const make = (draw, colour) => {
    const c = document.createElement('canvas');
    c.width = c.height = px;
    const g = c.getContext('2d');
    g.scale(px / SPRITE, px / SPRITE);
    g.translate(SPRITE / 2, SPRITE / 2);
    draw(g, colour);
    return c;
  };
  const seed = (g, colour) => {
    // a grain / seed: a lens with a light ridge
    const grad = g.createLinearGradient(-12, 0, 12, 0);
    grad.addColorStop(0, colour);
    grad.addColorStop(0.45, '#F3DDB0');
    grad.addColorStop(1, colour);
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(60,40,20,0.35)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(0, -22);
    g.lineTo(0, 22);
    g.stroke();
  };
  const leaf = (g, colour) => {
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(0, -30);
    g.bezierCurveTo(17, -15, 15, 16, 0, 30);
    g.bezierCurveTo(-15, 16, -17, -15, 0, -30);
    g.fill();
    g.strokeStyle = 'rgba(16,48,26,0.4)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, -24);
    g.lineTo(0, 30);
    g.stroke();
  };
  const pollen = (g, colour) => {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    grad.addColorStop(0, colour);
    grad.addColorStop(0.35, colour);
    grad.addColorStop(1, 'rgba(242,193,78,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, 30, 0, Math.PI * 2);
    g.fill();
  };
  const speck = (g, colour) => {
    g.fillStyle = colour;
    g.beginPath();
    // an irregular crumb
    const r = [24, 18, 26, 20, 23, 17, 25];
    r.forEach((rr, i) => {
      const a = (i / r.length) * Math.PI * 2;
      if (i === 0) g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    });
    g.closePath();
    g.fill();
  };
  return {
    seed: COLOURS.seed.map((c) => make(seed, c)),
    leaf: COLOURS.leaf.map((c) => make(leaf, c)),
    pollen: COLOURS.pollen.map((c) => make(pollen, c)),
    speck: COLOURS.speck.map((c) => make(speck, c)),
  };
}

/**
 * Site-wide background: seeds, pollen, small leaves and soil specks drifting on a light breeze,
 * gusting with the same wind that moves the hero water (wind.js).
 *
 * - One fixed Canvas 2D layer (pointer-events none, aria-hidden), above section backgrounds and
 *   below their content (`.wrap` is lifted above it in index.css), so it never takes clicks.
 * - Starts after load + idle (costs nothing before LCP); pixel ratio capped at 1.5.
 * - Density follows the section filling the screen: sparse and faint on text sections, richer
 *   in the hero, richest while the product ring is on screen (ambientBus). Fewer on phones and
 *   low-power machines.
 * - Particles drift away from the pointer and shift slightly with scroll (parallax by depth).
 * - Paused while the tab is hidden. Reduced motion: nothing is drawn.
 */
export default function Ambient() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!ambientAllowed()) return undefined;
    let idle = 0;
    let timer = 0;
    const start = () => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(() => setOn(true), { timeout: 2500 });
      else timer = window.setTimeout(() => setOn(true), 800);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!on || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let w = 0, h = 0, dpr = 1;
    let sprites = makeSprites(canvasDpr(window.devicePixelRatio));
    let target = 0;
    let sectionLevel = 'hero';
    let level = getAmbientLevel() ?? sectionLevel;
    const parts = [];
    const rand = Math.random;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const retarget = () => {
      target = particleCount(level, { width: w, height: h, cores: navigator.hardwareConcurrency, memory: navigator.deviceMemory, coarse });
      if (parts.length === 0) for (let i = 0; i < target; i++) parts.push(spawnParticle(rand, w, h, true, level));
    };
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const nd = canvasDpr(window.devicePixelRatio);
      if (nd !== dpr) sprites = makeSprites(nd);
      dpr = nd;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      retarget();
    };
    const setLevel = (l) => {
      if (l === level) return;
      level = l;
      for (const p of parts) fitToLevel(p, l, rand);
      retarget();
      canvas.dataset.level = l;
    };

    // The section across the middle of the screen sets the level.
    const sections = [...document.querySelectorAll('main > section[id], footer')];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          sectionLevel = e.target.tagName === 'FOOTER' ? 'text' : levelForSection(e.target.id);
          if (!getAmbientLevel()) setLevel(sectionLevel);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    const offLevel = onAmbientLevel((l) => setLevel(l ?? sectionLevel));

    let mx = -9999, my = -9999;
    const move = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const out = () => {
      mx = my = -9999;
    };

    let raf = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let t = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sy = window.scrollY;
      const ds = sy - lastScroll;
      lastScroll = sy;
      t += dt;
      // gusts of the same wind that moves the hero water: everything speeds up downwind together
      const gust = gustAt(t);
      const windK = 0.45 + 1.35 * gust;
      if (parts.length < target) parts.push(spawnParticle(rand, w, h, false, level));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        const push = repel(p.x, p.y, mx, my);
        p.px = (p.px + push.dx * dt * 6) * 0.94;
        p.py = (p.py + push.dy * dt * 6) * 0.94;
        p.x += (p.vx * windK + Math.cos(t * p.swayFreq * Math.PI * 2 + p.phase) * p.sway * (0.7 + gust) + p.px) * dt;
        p.y += (p.vy * (1.15 - gust * 0.35) + p.py) * dt - ds * p.depth * 0.18;
        p.rot += p.spin * dt * windK;
        const m = p.size * 2;
        if (p.y > h + m || p.y < -h * 0.6 || p.x < -m * 2 || p.x > w + m * 2) {
          if (parts.length > target) {
            parts.splice(i, 1);
            continue;
          }
          Object.assign(p, spawnParticle(rand, w, h, false, level));
          if (ds < 0) p.y = h + m * 0.5 - Math.random() * 20;
          continue;
        }
        const s = p.size / SPRITE;
        const flip = p.kind === 'pollen' || p.kind === 'speck' ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(t * p.flip * Math.PI * 2 + p.phase));
        const cos = Math.cos(p.rot), sin = Math.sin(p.rot);
        const sx = s * flip * dpr, syy = s * dpr;
        ctx.setTransform(cos * sx, sin * sx, -sin * syy, cos * syy, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(sprites[p.kind][p.tone], -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
      }
      ctx.globalAlpha = 1;
    };

    const visibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };

    resize();
    raf = requestAnimationFrame(frame);
    canvas.dataset.on = '1';
    canvas.dataset.level = level;
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      io.disconnect();
      offLevel();
      delete canvas.dataset.on;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', out);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [on]);

  return <canvas ref={ref} aria-hidden="true" className="ambient-layer" />;
}
