import { test, expect, beforeEach } from 'vitest';
import { initialState, reducer } from '../chat/machine.js';
import { saveChat, loadChat, clearChat } from '../chat/storage.js';

const run = (state, ...actions) => actions.reduce(reducer, state);
const lastBot = (s) => [...s.messages].reverse().find((m) => m.from === 'bot');

test('starts with the greeting and quick replies', () => {
  const s = initialState();
  expect(s.step).toBe('greet');
  expect(lastBot(s).key).toBe('greeting');
});

test('happy path ends confirmed with the name filled in', () => {
  const s = run(
    initialState(),
    { type: 'QUICK', value: 'phosphate' },
    { type: 'QUICK', value: 'farm' },
    { type: 'TEXT', value: '50 kg' },
    { type: 'TEXT', value: 'Ram' },
    { type: 'TEXT', value: '9801069699' },
    { type: 'TEXT', value: 'Chitwan' },
  );
  expect(s.step).toBe('confirm');
  expect(s.done).toBe(true);
  expect(lastBot(s)).toMatchObject({ key: 'confirm', vars: { name: 'Ram' } });
  expect(s.data).toEqual({ product: 'phosphate', buyerType: 'farm', quantity: '50 kg', name: 'Ram', phone: '+9779801069699', location: 'Chitwan' });
});

test('PRESELECT starts at buyer type with the product set', () => {
  const s = reducer(initialState(), { type: 'PRESELECT', product: 'carbon' });
  expect(s.step).toBe('buyerType');
  expect(s.data.product).toBe('carbon');
});

test('Price / Bulk Order sets buyer type and asks for the product', () => {
  const s = reducer(initialState(), { type: 'QUICK', value: 'bulk' });
  expect(s.data.buyerType).toBe('bulk');
  expect(s.step).toBe('product');
});

test('Become a Dealer sets buyer type dealer', () => {
  const s = reducer(initialState(), { type: 'QUICK', value: 'dealer' });
  expect(s.data.buyerType).toBe('dealer');
  expect(s.step).toBe('product');
});

test('after picking the product in the bulk path it goes straight to quantity', () => {
  const s = run(initialState(), { type: 'QUICK', value: 'bulk' }, { type: 'QUICK', value: 'bonemeal' });
  expect(s.step).toBe('quantity');
});

test('Talk to a Person shows contacts and ends', () => {
  const s = reducer(initialState(), { type: 'QUICK', value: 'person' });
  expect(s.step).toBe('person');
  expect(s.done).toBe(true);
});

test('invalid phone keeps asking', () => {
  const s = run(
    initialState(),
    { type: 'PRESELECT', product: 'carbon' },
    { type: 'QUICK', value: 'farm' },
    { type: 'TEXT', value: '20 kg' },
    { type: 'TEXT', value: 'Sita' },
    { type: 'TEXT', value: '123' },
  );
  expect(s.step).toBe('phone');
  expect(lastBot(s).key).toBe('phoneInvalid');
});

test('empty text is rejected without moving on', () => {
  const s = run(initialState(), { type: 'PRESELECT', product: 'carbon' }, { type: 'QUICK', value: 'farm' }, { type: 'TEXT', value: '   ' });
  expect(s.step).toBe('quantity');
  expect(lastBot(s).key).toBe('textInvalid');
});

test('user answers are echoed as user messages', () => {
  const s = run(initialState(), { type: 'QUICK', value: 'phosphate' });
  expect(s.messages.some((m) => m.from === 'user' && m.choice === 'phosphate')).toBe(true);
});

test('RESTART returns to the greeting', () => {
  const s = run(initialState(), { type: 'QUICK', value: 'person' }, { type: 'RESTART' });
  expect(s).toEqual(initialState());
});

beforeEach(() => clearChat());
test('save then load returns the same state (survives switching language pages)', () => {
  const s = run(initialState(), { type: 'QUICK', value: 'phosphate' }, { type: 'QUICK', value: 'dealer' });
  saveChat({ state: s, open: true });
  expect(loadChat()).toEqual({ state: s, open: true });
});
test('load with nothing stored returns null', () => {
  expect(loadChat()).toBeNull();
});
