// Any button on the page can open Krishi Sathi:
//   openChat()                        → greeting
//   openChat({ product: 'carbon' })   → product preselected ("Inquire Now")
//   openChat({ intent: 'quote' })     → greeting (Request a Quote / Contact Us)
export const OPEN_EVENT = 'krishi:open';

export function openChat(detail = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail }));
}

export function onOpenChat(handler) {
  const listener = (e) => handler(e.detail || {});
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}
