import { normalizeNepalPhone } from './phone.js';

/**
 * Krishi Sathi conversation as a pure state machine (no UI, no network).
 *
 * Steps: greet → (product | buyerType, in whichever order is still missing)
 *        → quantity → name → phone → location → confirm
 *        'person' = "Talk to a Person" (contacts shown, done).
 *
 * Messages: { from: 'bot', key, vars? } — key indexes site.chat copy;
 *           { from: 'user', text } or { from: 'user', choice, group }.
 */
const PRODUCTS = ['phosphate', 'carbon', 'bonemeal', 'all'];
const BUYERS = ['farm', 'bulk', 'dealer'];
const MAX_TEXT = 200;

export function initialState() {
  return {
    step: 'greet',
    messages: [{ from: 'bot', key: 'greeting' }],
    data: { product: null, buyerType: null, quantity: null, name: null, phone: null, location: null },
    done: false,
  };
}

const bot = (key, vars) => (vars ? { from: 'bot', key, vars } : { from: 'bot', key });

/** Move to whichever question is next, given what we know. */
function advance(state) {
  const d = state.data;
  let step;
  if (!d.product) step = 'product';
  else if (!d.buyerType) step = 'buyerType';
  else if (!d.quantity) step = 'quantity';
  else if (!d.name) step = 'name';
  else if (!d.phone) step = 'phone';
  else if (!d.location) step = 'location';
  else return { ...state, step: 'confirm', done: true, messages: [...state.messages, bot('confirm', { name: d.name })] };
  return { ...state, step, messages: [...state.messages, bot(step)] };
}

function withData(state, patch, userMsg) {
  return { ...state, data: { ...state.data, ...patch }, messages: [...state.messages, userMsg] };
}

function reask(state, key) {
  return { ...state, messages: [...state.messages, bot(key)] };
}

export function reducer(state, action) {
  if (action.type === 'RESTART') return initialState();
  if (state.done) return state;

  if (action.type === 'PRESELECT') {
    if (!PRODUCTS.includes(action.product)) return state;
    return advance({ ...state, data: { ...state.data, product: action.product } });
  }

  if (action.type === 'QUICK') {
    const v = action.value;
    const user = { from: 'user', choice: v, group: state.step };
    if (state.step === 'greet') {
      if (v === 'person') return { ...withData(state, {}, user), step: 'person', done: true, messages: [...state.messages, user, bot('person')] };
      if (v === 'bulk' || v === 'dealer') return advance(withData(state, { buyerType: v }, user));
      if (PRODUCTS.includes(v)) return advance(withData(state, { product: v }, user));
      return state;
    }
    if (state.step === 'product' && PRODUCTS.includes(v)) return advance(withData(state, { product: v }, user));
    if (state.step === 'buyerType' && BUYERS.includes(v)) return advance(withData(state, { buyerType: v }, user));
    if (state.step === 'quantity') return advance(withData(state, { quantity: String(v) }, user));
    return state;
  }

  if (action.type === 'TEXT') {
    const text = String(action.value ?? '').trim().slice(0, MAX_TEXT);
    const user = { from: 'user', text };
    if (!text) return reask(state, 'textInvalid');
    switch (state.step) {
      case 'quantity':
        return advance(withData(state, { quantity: text }, user));
      case 'name':
        return advance(withData(state, { name: text }, user));
      case 'phone': {
        const phone = normalizeNepalPhone(text);
        if (!phone) return reask({ ...state, messages: [...state.messages, user] }, 'phoneInvalid');
        return advance(withData(state, { phone }, user));
      }
      case 'location':
        return advance(withData(state, { location: text }, user));
      default:
        // Free text while a choice is expected: show it, ask the same question again.
        return reask({ ...state, messages: [...state.messages, user] }, state.step === 'greet' ? 'greeting' : state.step);
    }
  }
  return state;
}
