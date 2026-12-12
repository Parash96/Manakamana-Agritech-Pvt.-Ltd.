import { test, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Products from '../sections/Products.jsx';
import * as bus from '../chat/chatBus.js';

const wrap = (lang = 'en') => render(<I18nProvider lang={lang}><Products /></I18nProvider>);

test('three product cards', () => {
  wrap();
  expect(screen.getAllByRole('article')).toHaveLength(3);
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Organic Phosphate Fertilizer', 'Organic Carbon Fertilizer', 'Bone Meal']);
});

test('details open a dialog with benefits, crops, application and pack sizes; Esc closes and restores focus', async () => {
  const user = userEvent.setup();
  wrap();
  const btn = screen.getAllByRole('button', { name: /View details/ })[0];
  await user.click(btn);
  const dialog = screen.getByRole('dialog', { name: 'Organic Phosphate Fertilizer' });
  expect(within(dialog).getByRole('heading', { name: 'Benefits' })).toBeInTheDocument();
  expect(within(dialog).getByRole('heading', { name: 'Suitable crops' })).toBeInTheDocument();
  expect(within(dialog).getByRole('heading', { name: 'How to apply' })).toBeInTheDocument();
  expect(within(dialog).getByText('30–50 kg')).toBeInTheDocument();
  expect(within(dialog).getByText('1 kg · 5 kg · 30 kg')).toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(btn).toHaveFocus();
});

test('unknown pack sizes say to ask us', async () => {
  const user = userEvent.setup();
  wrap();
  await user.click(screen.getAllByRole('button', { name: /View details/ })[2]);
  expect(within(screen.getByRole('dialog')).getByText('Ask us for pack sizes')).toBeInTheDocument();
});

test('Inquire Now on a card opens the chat with that product', async () => {
  const spy = vi.spyOn(bus, 'openChat');
  const user = userEvent.setup();
  wrap();
  await user.click(screen.getAllByRole('button', { name: /Inquire Now/ })[1]);
  expect(spy).toHaveBeenCalledWith({ product: 'carbon' });
  spy.mockRestore();
});

test('Inquire Now inside the dialog closes it and opens the chat', async () => {
  const spy = vi.spyOn(bus, 'openChat');
  const user = userEvent.setup();
  wrap();
  await user.click(screen.getAllByRole('button', { name: /View details/ })[2]);
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Inquire Now/ }));
  expect(spy).toHaveBeenCalledWith({ product: 'bonemeal' });
  expect(screen.queryByRole('dialog')).toBeNull();
  spy.mockRestore();
});
