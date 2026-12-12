// The conversation survives page reloads and the EN ↔ नेपाली page switch
// (sessionStorage: cleared when the browser tab is closed).
const KEY = 'krishi-sathi';

export function saveChat(value) {
  try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* private mode / quota: ignore */ }
}
export function loadChat() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function clearChat() {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
}
