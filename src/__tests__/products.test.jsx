import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import { CartProvider } from '../cart/CartProvider.jsx';
import ProductRing from '../sections/ProductRing.jsx';
import * as bus from '../chat/chatBus.js';

const wrap = (lang = 'en') => render(<I18nProvider lang={lang}><CartProvider><ProductRing /></CartProvider></I18nProvider>);

const realMatchMedia = window.matchMedia;
const reduceMotion = (on) => {
  window.matchMedia = (q) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
};

afterEach(() => {
  window.matchMedia = realMatchMedia;
});

beforeEach(() => {
  reduceMotion(true);
  localStorage.clear();
  sessionStorage.clear();
});

test('the products section keeps the #products anchor and lists four product types for screen readers', () => {
  const { container } = wrap();
  expect(container.querySelector('section#products')).not.toBeNull();
  const list = screen.getByRole('list', { name: 'Product types' });
  expect(within(list).getAllByRole('article')).toHaveLength(4);
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
    'Organic Phosphate Fertilizer', 'Organic Carbon Fertilizer', 'Bone Meal', 'Bulk & institutional orders',
  ]);
});

test('reduced motion keeps the static grid', () => {
  const { container } = wrap();
  expect(container.querySelector('section#products').dataset.mode).toBe('static');
});

test('with motion the ring turns one card per arrow key, stops at the ends, and a click on a side card brings it round', async () => {
  reduceMotion(false);
  const user = userEvent.setup();
  const { container } = wrap();
  const section = container.querySelector('section#products');
  expect(section.dataset.mode).toBe('ring');
  expect(section.dataset.active).toBe('phosphate');
  screen.getAllByRole('button', { name: /View details/ })[0].focus();
  await user.keyboard('{ArrowRight}');
  expect(section.dataset.active).toBe('carbon');
  await user.keyboard('{ArrowLeft}{ArrowLeft}');
  expect(section.dataset.active).toBe('phosphate');
  // a click on a card that is not in front turns the ring instead of pressing its button
  await user.click(screen.getAllByRole('button', { name: /View details/ })[1]);
  expect(section.dataset.active).toBe('carbon');
  expect(screen.queryByRole('dialog')).toBeNull();
  // all four cards stay in the accessibility tree
  expect(within(screen.getByRole('list', { name: 'Product types' })).getAllByRole('article')).toHaveLength(4);
});

test('each product card has View details and Add to cart; the bulk card links to contact', () => {
  wrap();
  expect(screen.getAllByRole('button', { name: /View details/ })).toHaveLength(3);
  expect(screen.getAllByRole('button', { name: /^Add to cart/ })).toHaveLength(3);
  expect(screen.getByRole('link', { name: /Ask for a bulk quote/ })).toHaveAttribute('href', '#contact');
});

test('prices: a reference price per pack, "Price on request" where none is known', async () => {
  const user = userEvent.setup();
  wrap();
  const phosphate = screen.getAllByRole('article')[0];
  expect(within(phosphate).getByText('Rs. 100')).toBeInTheDocument();
  await user.selectOptions(within(phosphate).getByRole('combobox', { name: 'Pack size' }), '30 kg');
  expect(within(phosphate).getByText('Price on request')).toBeInTheDocument();
  const bone = screen.getAllByRole('article')[2];
  expect(within(bone).getByText('Standard pack')).toBeInTheDocument();
  expect(within(bone).getByText('Price on request')).toBeInTheDocument();
});

test('details open a dialog with benefits, crops, application and pack sizes; Esc closes and restores focus', async () => {
  const user = userEvent.setup();
  wrap();
  const btn = screen.getAllByRole('button', { name: /View details/ })[0];
  await user.click(btn);
  const dialog = await screen.findByRole('dialog', { name: 'Organic Phosphate Fertilizer' });
  expect(within(dialog).getByRole('heading', { name: 'Benefits' })).toBeInTheDocument();
  expect(within(dialog).getByRole('heading', { name: 'Suitable crops' })).toBeInTheDocument();
  expect(within(dialog).getByRole('heading', { name: 'How to apply' })).toBeInTheDocument();
  expect(within(dialog).getByText('30–50 kg')).toBeInTheDocument();
  expect(within(dialog).getByText('1 kg · 5 kg · 30 kg')).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: /^Add to cart/ })).toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(btn).toHaveFocus();
});

test('unknown pack sizes say to ask us', async () => {
  const user = userEvent.setup();
  wrap();
  await user.click(screen.getAllByRole('button', { name: /View details/ })[2]);
  expect(within(await screen.findByRole('dialog')).getByText('Ask us for pack sizes')).toBeInTheDocument();
});

test('Inquire Now inside the dialog closes it and opens the chat', async () => {
  const spy = vi.spyOn(bus, 'openChat');
  const user = userEvent.setup();
  wrap();
  await user.click(screen.getAllByRole('button', { name: /View details/ })[2]);
  await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: /Inquire Now/ }));
  expect(spy).toHaveBeenCalledWith({ product: 'bonemeal' });
  expect(screen.queryByRole('dialog')).toBeNull();
  spy.mockRestore();
});

test('Nepali: names, Devanagari pack sizes and prices', () => {
  wrap('ne');
  const phosphate = screen.getAllByRole('article')[0];
  expect(within(phosphate).getByRole('option', { name: '५ केजी' })).toBeInTheDocument();
  expect(within(phosphate).getByText('रु. १००')).toBeInTheDocument();
});
