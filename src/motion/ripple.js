import { prefersReducedMotion } from './prefersReducedMotion.js';

/** Soft ripple from the pointer position on .btn hover and press (spec §6.4). */
export function initRipples() {
  if (typeof document === 'undefined' || prefersReducedMotion()) return () => {};
  const spawn = (e) => {
    const btn = e.target.closest?.('.btn');
    if (!btn) return;
    if (e.type === 'pointerover' && btn.contains(e.relatedTarget)) return; // moving between children
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.width = s.style.height = `${size}px`;
    s.style.left = `${e.clientX - r.left - size / 2}px`;
    s.style.top = `${e.clientY - r.top - size / 2}px`;
    btn.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  };
  document.addEventListener('pointerover', spawn, { passive: true });
  document.addEventListener('pointerdown', spawn, { passive: true });
  return () => {
    document.removeEventListener('pointerover', spawn);
    document.removeEventListener('pointerdown', spawn);
  };
}
