import { useEffect, useRef, useState } from 'react';
import { cursorAllowed, cursorStateFor } from './cursorGate.js';
import { createTrail } from './cursorTrail.js';
import { canvasDpr } from './ambientMath.js';

const COLOURS = {
  pollen: ['#F2C14E', '#FFE29A', '#E9B23A'],
  seed: ['#C99A5B', '#B88A4A', '#D9B57A'],
  leaf: ['#6DBE45', '#8ED06A', '#4E9A3A'],
};

function drawParticle(g, p) {
  g.globalAlpha = p.alpha * (p.kind === 'pollen' ? 0.95 : 0.85);
  g.fillStyle = COLOURS[p.kind][p.tone % 3];
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.rot);
  g.beginPath();
  if (p.kind === 'pollen') {
    g.arc(0, 0, p.size, 0, Math.PI * 2);
  } else if (p.kind === 'seed') {
    g.ellipse(0, 0, p.size * 0.55, p.size * 1.15, 0, 0, Math.PI * 2);
  } else {
    const s = p.size * 1.2;
    g.moveTo(0, -s);
    g.quadraticCurveTo(s * 0.8, 0, 0, s);
    g.quadraticCurveTo(-s * 0.8, 0, 0, -s);
  }
  g.fill();
  g.restore();
}

/**
 * Interactive cursor for mouse and trackpad (never on touch or under reduced motion): a crisp
 * leaf-green dot exactly on the pointer inside a thin ring that trails it slightly. Moving leaves
 * a short trail of pollen, seed husks and leaf flecks that drift and fade within a second (more and
 * bigger when moving fast). Over links and buttons the ring blooms; a click sends out a burst;
 * over the before/after handle and the product ring ([data-cursor="drag"]) it shows a drag ring
 * with arrows. Over form fields and iframes it steps aside for the native cursor. If anything
 * throws, the native cursor comes back.
 */
export default function Cursor() {
  const [on, setOn] = useState(false);
  const box = useRef(null);
  const ring = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (cursorAllowed()) setOn(true);
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    const html = document.documentElement;
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    const trail = createTrail();
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, visible = false, running = false, dpr = 1;
    let state = 'idle';

    const show = (v) => {
      if (v === visible) return;
      visible = v;
      html.dataset.cursorVisible = v ? '1' : '0';
    };
    const fail = (err) => {
      console.warn('[cursor] disabled:', err);
      cancelAnimationFrame(raf);
      html.classList.remove('has-cursor');
      delete html.dataset.cursorVisible;
      setOn(false);
    };
    const resize = () => {
      if (!canvas) return;
      dpr = canvasDpr(window.devicePixelRatio);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    const frame = (now) => {
      try {
        if (box.current) box.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        // the ring follows with a little lag
        rx += (x - rx) * 0.32;
        ry += (y - ry) * 0.32;
        if (ring.current) ring.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
        trail.step(now);
        if (g) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, canvas.width, canvas.height);
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          for (const p of trail.particles) drawParticle(g, p);
          g.globalAlpha = 1;
        }
        // keep running while anything still moves; else rest until the next pointer event
        if (trail.particles.length || Math.abs(x - rx) > 0.3 || Math.abs(y - ry) > 0.3) raf = requestAnimationFrame(frame);
        else running = false;
      } catch (err) {
        fail(err);
      }
    };
    const kick = () => {
      if (running || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    const guard = (fn) => (e) => {
      try {
        fn(e);
      } catch (err) {
        fail(err);
      }
    };
    const move = guard((e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return show(false);
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        rx = x;
        ry = y;
        trail.reset();
      }
      show(true);
      if (state !== 'native') trail.move(x, y, performance.now());
      kick();
    });
    const over = guard((e) => {
      state = cursorStateFor(e.target);
      if (box.current) box.current.dataset.state = state;
      if (ring.current) ring.current.dataset.state = state;
    });
    const down = guard((e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      ring.current?.classList.add('is-down');
      if (state !== 'native') trail.burst(e.clientX, e.clientY, performance.now());
      kick();
    });
    const up = () => ring.current?.classList.remove('is-down');
    const leave = () => show(false);
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
        trail.reset();
      }
    };

    try {
      resize();
      html.classList.add('has-cursor');
      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerover', over, { passive: true });
      window.addEventListener('pointerdown', down, { passive: true });
      window.addEventListener('pointerup', up, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      html.addEventListener('pointerleave', leave);
      document.addEventListener('visibilitychange', visibility);
    } catch (err) {
      fail(err);
    }
    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove('has-cursor');
      delete html.dataset.cursorVisible;
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('resize', resize);
      html.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div aria-hidden="true" className="trail-cursor">
      <canvas ref={canvasRef} className="trail-canvas" />
      <div ref={ring} className="cursor-ring-box" data-state="idle">
        <div className="cursor-ring" />
        <div className="cursor-drag">
          <svg viewBox="-30 -30 60 60" width="60" height="60">
            <circle r="26" fill="rgb(16 48 26 / .55)" stroke="#8ED06A" strokeWidth="1.5" />
            <path d="M-12 0 L-6 -5 M-12 0 L-6 5 M-12 0 H12 M12 0 L6 -5 M12 0 L6 5" stroke="#FBF8F4" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      <div ref={box} className="cursor-dot-box" data-state="idle">
        <div className="cursor-dot" />
      </div>
    </div>
  );
}
