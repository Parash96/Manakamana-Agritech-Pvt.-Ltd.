import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Accessible modal: focus moves in, Tab is trapped, Escape closes, focus
 * returns to whatever opened it, page scroll is locked while open.
 */
export default function Modal({ onClose, labelledBy, label, className = '', children, onKeyDown, variant = 'center' }) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    const el = ref.current;
    (el.querySelector('[data-autofocus]') ?? el).focus();
    document.documentElement.classList.add('menu-open');
    window.__lenis?.stop();
    return () => {
      document.documentElement.classList.remove('menu-open');
      window.__lenis?.start();
      if (opener && typeof opener.focus === 'function') opener.focus();
    };
  }, []);

  const handleKey = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key === 'Tab') {
      const f = [...ref.current.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    onKeyDown?.(e);
  };

  const ui = (
    <div
      className={`modal-root fixed inset-0 z-[70] flex ${variant === 'drawer' ? 'is-drawer justify-end' : 'items-end justify-center sm:items-center sm:p-6'}`}
      onKeyDown={handleKey}
    >
      <div className="modal-backdrop absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
        tabIndex={-1}
        data-lenis-prevent
        className={`modal-panel relative overscroll-contain outline-none ${className}`}
      >
        {children}
      </div>
    </div>
  );
  // Rendered at the end of <body>: outside sections with their own gestures and cursor states.
  return typeof document === 'undefined' ? ui : createPortal(ui, document.body);
}
