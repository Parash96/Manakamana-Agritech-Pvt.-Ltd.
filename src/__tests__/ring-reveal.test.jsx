import { test, expect, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import { CartProvider } from '../cart/CartProvider.jsx';
import ProductRing from '../sections/ProductRing.jsx';

const renderRing = () => render(<I18nProvider lang="en"><CartProvider><ProductRing /></CartProvider></I18nProvider>);

test('server HTML shows the content (no reveal state); the browser holds it until the roots have grown', () => {
  const cbs = [];
  const IO = window.IntersectionObserver;
  window.IntersectionObserver = class { constructor(cb) { cbs.push(cb); } observe() {} disconnect() {} };
  vi.useFakeTimers();
  const { container } = renderRing();
  const sec = container.querySelector('#products');
  expect(sec).toHaveAttribute('data-reveal', 'pending');
  act(() => cbs.forEach((cb) => cb([{ isIntersecting: true }])));
  expect(sec).toHaveAttribute('data-reveal', 'roots');
  expect(container.querySelector('.roots-backdrop')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(2000); });
  expect(sec).toHaveAttribute('data-reveal', 'shown');
  vi.useRealTimers();
  window.IntersectionObserver = IO;
});

test('reduced motion: the grown roots and the content at once', () => {
  const mm = window.matchMedia;
  window.matchMedia = (q) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const { container } = renderRing();
  expect(container.querySelector('#products')).toHaveAttribute('data-reveal', 'shown');
  window.matchMedia = mm;
});
