import { useEffect, useRef, useState } from 'react';
import { cursorAllowed, cursorStateFor } from './cursorGate.js';

const RIPPLES = 4;

/** A seed whose two leaves sprout over links and buttons. Drawn round (0,0) = the hotspot. */
function Seed() {
  return (
    <svg viewBox="-24 -24 48 48" width="48" height="48" className="seed-svg" aria-hidden="true">
      <g className="seed-sprout">
        <path className="seed-stem" d="M0 -2 C 0 -7, 0 -10, 0 -13" fill="none" stroke="#3E8A2E" strokeWidth="1.8" strokeLinecap="round" />
        <path className="seed-leaf seed-leaf-l" d="M0 -12 C -4 -18, -12 -19, -16 -15 C -12 -10, -5 -9, 0 -12 Z" fill="#6DBE45" stroke="#1E4D2B" strokeOpacity=".5" strokeWidth=".8" />
        <path className="seed-leaf seed-leaf-r" d="M0 -12 C 4 -18, 12 -19, 16 -15 C 12 -10, 5 -9, 0 -12 Z" fill="#8ED06A" stroke="#1E4D2B" strokeOpacity=".5" strokeWidth=".8" />
      </g>
      <ellipse className="seed-body" cx="0" cy="0" rx="4.6" ry="6.4" fill="#B88A4A" stroke="#4A3018" strokeWidth="1" />
      <path d="M0 -4.6 C 1.4 -1.5, 1.4 1.5, 0 4.6" fill="none" stroke="#F3DDB0" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Interactive cursor for mouse and trackpad (never on touch or under reduced motion). A small
 * seed sits exactly on the pointer (clicks land where they look); over links and buttons it
 * sprouts two leaves; a click sends out a ripple; over the before/after handle and the product
 * ring ([data-cursor="drag"]) it shows a drag ring with arrows. Over form fields and iframes it
 * steps aside for the native cursor. If anything throws, the native cursor comes back.
 */
export default function Cursor() {
  const [on, setOn] = useState(false);
  const box = useRef(null);
  const ripples = useRef(null);

  useEffect(() => {
    if (cursorAllowed()) setOn(true);
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    const html = document.documentElement;
    let x = -100, y = -100, raf = 0, visible = false, dirty = false, n = 0;
    const show = (v) => {
      if (v === visible) return;
      visible = v;
      html.dataset.cursorVisible = v ? '1' : '0';
    };
    const fail = (err) => {
      console.warn('[cursor] disabled:', err);
      html.classList.remove('has-cursor');
      delete html.dataset.cursorVisible;
      setOn(false);
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!dirty || !box.current) return;
      box.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      dirty = false;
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
      dirty = true;
      show(true);
    });
    const over = guard((e) => {
      if (box.current) box.current.dataset.state = cursorStateFor(e.target);
    });
    const down = guard((e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      box.current?.classList.add('is-down');
      const el = ripples.current?.children[n++ % RIPPLES];
      if (el) {
        el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        el.classList.remove('is-on');
        void el.offsetWidth;
        el.classList.add('is-on');
      }
    });
    const up = () => box.current?.classList.remove('is-down');
    const leave = () => show(false);

    try {
      html.classList.add('has-cursor');
      raf = requestAnimationFrame(loop);
      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerover', over, { passive: true });
      window.addEventListener('pointerdown', down, { passive: true });
      window.addEventListener('pointerup', up, { passive: true });
      html.addEventListener('pointerleave', leave);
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
      html.removeEventListener('pointerleave', leave);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div aria-hidden="true" className="seed-cursor">
      <div ref={ripples}>
        {Array.from({ length: RIPPLES }, (_, i) => <i key={i} className="seed-ripple" />)}
      </div>
      <div ref={box} className="seed-box" data-state="idle">
        <div className="seed-drag">
          <svg viewBox="-30 -30 60 60" width="60" height="60">
            <circle r="26" fill="rgb(16 48 26 / .55)" stroke="#8ED06A" strokeWidth="1.5" />
            <path d="M-12 0 L-6 -5 M-12 0 L-6 5 M-12 0 H12 M12 0 L6 -5 M12 0 L6 5" stroke="#FBF8F4" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
        <div className="seed-scale"><Seed /></div>
      </div>
    </div>
  );
}
