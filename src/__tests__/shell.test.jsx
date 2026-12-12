import { test, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Img from '../components/Img.jsx';
import * as bus from '../chat/chatBus.js';
import site from '../config/site.config.js';
import manifest from '../assets/img-manifest.json';

const wrap = (ui, lang = 'en') => render(<I18nProvider lang={lang}>{ui}</I18nProvider>);

test('header language toggle links to the other language page', () => {
  wrap(<Header />);
  expect(screen.getByRole('link', { name: 'नेपालीमा हेर्नुहोस्' })).toHaveAttribute('href', '/ne/');
});
test('nepali header links back to english', () => {
  wrap(<Header />, 'ne');
  expect(screen.getByRole('link', { name: 'View in English' })).toHaveAttribute('href', '/');
});

test('menu button toggles aria-expanded and lists the six links', async () => {
  const user = userEvent.setup();
  wrap(<Header />);
  const btn = screen.getByRole('button', { name: 'Open menu' });
  expect(btn).toHaveAttribute('aria-expanded', 'false');
  await user.click(btn);
  expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
  const nav = screen.getByRole('navigation', { name: 'Menu' });
  const links = within(nav).getAllByRole('link');
  expect(links.map((l) => l.textContent)).toEqual(['Home', 'Products', 'About', 'Why Organic', 'Gallery', 'Contact']);
  expect(links.map((l) => l.getAttribute('href'))).toEqual(['#home', '#products', '#about', '#why-organic', '#gallery', '#contact']);
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('navigation', { name: 'Menu' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus();
});

test('header Contact Us opens the chat', async () => {
  const spy = vi.spyOn(bus, 'openChat');
  const user = userEvent.setup();
  wrap(<Header />);
  await user.click(screen.getByRole('button', { name: 'Contact Us' }));
  expect(spy).toHaveBeenCalledWith({ intent: 'contact' });
  spy.mockRestore();
});

test('footer has the copyright, facebook link and phone', () => {
  wrap(<Footer />);
  expect(screen.getByText('© 2026 Manakamana Agritech Pvt. Ltd.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Facebook/ })).toHaveAttribute('href', 'https://www.facebook.com/manakamanaagritech/');
  expect(screen.getAllByRole('link', { name: '+977 9801069699' })[0]).toHaveAttribute('href', 'tel:+9779801069699');
});

test('Img renders responsive webp with size, alt and lazy loading', () => {
  wrap(<Img name="paddy" sizes="100vw" />);
  const img = screen.getByRole('img', { name: 'Green rice paddy fields' });
  expect(img).toHaveAttribute('loading', 'lazy');
  expect(img).toHaveAttribute('width', String(manifest.paddy.width));
  expect(img.getAttribute('srcset')).toContain('/img/paddy-960.webp 960w');
});
test('Img with priority loads eagerly', () => {
  wrap(<Img name="paddy" sizes="100vw" priority />);
  expect(screen.getByRole('img')).toHaveAttribute('loading', 'eager');
});

test('every manifest image has alt text in config and vice versa', () => {
  expect(Object.keys(manifest).sort()).toEqual(Object.keys(site.images).sort());
});
