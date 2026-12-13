import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import { CartProvider } from '../cart/CartProvider.jsx';
import ProductRing from '../sections/ProductRing.jsx';
import Header from '../components/Header.jsx';
import CartDrawer from '../cart/CartDrawer.jsx';
import CartBar from '../cart/CartBar.jsx';
import Checkout from '../cart/Checkout.jsx';

const page = (lang = 'en') =>
  render(
    <I18nProvider lang={lang}>
      <CartProvider>
        <Header />
        <ProductRing />
        <CartBar />
        <CartDrawer />
        <Checkout />
      </CartProvider>
    </I18nProvider>,
  );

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

const addPhosphate = async (user, qtyPlus = 0) => {
  const card = screen.getAllByRole('article')[0];
  for (let i = 0; i < qtyPlus; i++) await user.click(within(card).getByRole('button', { name: 'One more Organic Phosphate Fertilizer' }));
  await user.click(within(card).getByRole('button', { name: /^Add to cart/ }));
};

test('the first add opens the drawer with the line, its subtotal and the estimate note; the header counts it', async () => {
  const user = userEvent.setup();
  page();
  await addPhosphate(user, 1);
  const drawer = await screen.findByRole('dialog', { name: 'Your cart' });
  expect(within(drawer).getByText('Organic Phosphate Fertilizer')).toBeInTheDocument();
  expect(within(drawer).getAllByText('Rs. 200').length).toBeGreaterThan(0);
  expect(within(drawer).getByText("Estimated total — we'll confirm price and delivery.")).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Cart, 2 items' })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('mka-cart')).lines).toEqual([{ productId: 'phosphate', packKey: '1 kg', qty: 2 }]);
});

test('closing the drawer shows the status bar; a later add pulses it instead of reopening the drawer', async () => {
  const user = userEvent.setup();
  page();
  await addPhosphate(user);
  await user.click(await screen.findByRole('button', { name: 'Close cart' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  const bar = screen.getByRole('region', { name: 'Cart summary' });
  expect(within(bar).getByText('1 item')).toBeInTheDocument();
  expect(within(bar).getByText('Rs. 100')).toBeInTheDocument();
  expect(sessionStorage.getItem('mka-cart-dismissed')).toBe('1');

  const bone = screen.getAllByRole('article')[2];
  await user.click(within(bone).getByRole('button', { name: /^Add to cart/ }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getAllByText('+ Bone Meal added').length).toBeGreaterThan(0);
  expect(within(screen.getByRole('region', { name: 'Cart summary' })).getByText('+ items priced on confirmation')).toBeInTheDocument();
});

test('the bar minimises to a pill and expands again; View cart reopens the drawer', async () => {
  const user = userEvent.setup();
  page();
  await addPhosphate(user);
  await user.click(await screen.findByRole('button', { name: 'Close cart' }));
  await user.click(screen.getByRole('button', { name: 'Minimise cart summary' }));
  expect(screen.queryByRole('region', { name: 'Cart summary' })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Show cart summary: 1 item, Rs. 100' }));
  await user.click(screen.getByRole('button', { name: 'View cart' }));
  expect(await screen.findByRole('dialog', { name: 'Your cart' })).toBeInTheDocument();
});

test('drawer: quantity steps and remove; the bar hides when the cart is empty', async () => {
  const user = userEvent.setup();
  page();
  await addPhosphate(user);
  const drawer = await screen.findByRole('dialog', { name: 'Your cart' });
  await user.click(within(drawer).getByRole('button', { name: 'One more Organic Phosphate Fertilizer' }));
  expect(within(drawer).getAllByText('Rs. 200').length).toBe(2);
  await user.click(within(drawer).getByRole('button', { name: 'Remove Organic Phosphate Fertilizer' }));
  expect(within(drawer).getByText('Your cart is empty.')).toBeInTheDocument();
  await user.click(await screen.findByRole('button', { name: 'Close cart' }));
  expect(screen.queryByRole('region', { name: 'Cart summary' })).toBeNull();
});

test('checkout validates, opens WhatsApp with the order, and clears the cart only after the visitor confirms', async () => {
  const open = vi.spyOn(window, 'open').mockImplementation(() => null);
  const user = userEvent.setup();
  page();
  await addPhosphate(user);
  await user.click(await screen.findByRole('button', { name: 'Checkout' }));
  const dlg = await screen.findByRole('dialog', { name: 'Send your order' });
  expect(screen.queryByRole('region', { name: 'Cart summary' })).toBeNull();

  await user.click(within(dlg).getByRole('button', { name: 'Send order on WhatsApp' }));
  expect(within(dlg).getAllByText('Please fill this in.')).toHaveLength(4);
  expect(open).not.toHaveBeenCalled();

  await user.type(within(dlg).getByLabelText('Your name'), 'Ram & Sita');
  await user.type(within(dlg).getByLabelText('Mobile number'), '12345');
  await user.type(within(dlg).getByLabelText('Delivery address'), 'Ward #4, Bharatpur');
  await user.type(within(dlg).getByLabelText('District'), 'Chitwan');
  await user.click(within(dlg).getByRole('button', { name: 'Send order on WhatsApp' }));
  expect(within(dlg).getByText(/Please enter a Nepali mobile number/)).toBeInTheDocument();

  await user.clear(within(dlg).getByLabelText('Mobile number'));
  await user.type(within(dlg).getByLabelText('Mobile number'), '९८०१२३४५६७');
  await user.click(within(dlg).getByRole('button', { name: 'Send order on WhatsApp' }));
  expect(open).toHaveBeenCalledTimes(1);
  const url = open.mock.calls[0][0];
  expect(url.startsWith('https://wa.me/9779801069699?text=')).toBe(true);
  const text = decodeURIComponent(url.split('?text=')[1]);
  expect(text).toContain('Organic Phosphate Fertilizer (अर्गानिक फस्फेट मल)'.split(' (')[0]);
  expect(text).toContain('Ram & Sita');
  expect(text).toContain('+9779801234567');
  expect(text).toContain('Ward #4, Bharatpur');
  expect(localStorage.getItem('mka-cart')).toContain('phosphate');

  await user.click(within(dlg).getByRole('button', { name: 'Yes, I sent it. Clear my cart' }));
  expect(within(screen.getByRole('dialog')).getByText(/Thank you!/)).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('mka-cart')).lines).toEqual([]);
  open.mockRestore();
});

test('a saved cart comes back after reload', () => {
  localStorage.setItem('mka-cart', JSON.stringify({ v: 1, lines: [{ productId: 'carbon', packKey: '1 kg', qty: 3 }] }));
  page();
  expect(screen.getByRole('button', { name: 'Cart, 3 items' })).toBeInTheDocument();
});
