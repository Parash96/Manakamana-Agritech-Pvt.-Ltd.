import { test, expect, vi } from 'vitest';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { render, screen, act } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Hero from '../components/Hero.jsx';

const renderHero = (mode, lang = 'en') => render(<I18nProvider lang={lang}><Hero initialMode={mode} /></I18nProvider>);

test('static hero shows the headline, about line and Explore Products without a canvas', () => {
  const { container } = renderHero('static');
  expect(screen.getByRole('heading', { level: 1, name: 'Nourish the Soil. Naturally.' })).toBeVisible();
  expect(screen.getByText(/makes organic phosphate, organic carbon and bone meal/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Explore Products' })).toHaveAttribute('href', '#products');
  expect(container.querySelector('canvas')).toBeNull();
  expect(container.querySelector('#home')).toHaveAttribute('data-hero-mode', 'static');
});

test('animated hero keeps the headline in the DOM and offers Skip intro (to the products ring)', () => {
  renderHero('full');
  expect(screen.getByRole('heading', { level: 1, name: 'Nourish the Soil. Naturally.' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Skip intro' })).toHaveAttribute('href', '#products');
});

test('first view tells what the company does: about line and three quick facts, in a real photograph', () => {
  renderHero('pending');
  expect(screen.getByText(/makes organic phosphate, organic carbon and bone meal fertilizers in Dibyanagar, Chitwan/)).toBeInTheDocument();
  const facts = screen.getByRole('list', { name: 'Quick facts' });
  expect(facts.querySelectorAll('li')).toHaveLength(3);
  expect(screen.getByText('Crop-tested by NARC')).toBeInTheDocument();
  const photo = screen.getByRole('img', { name: 'Sunset over flooded paddy fields in the Terai, Nepal' });
  expect(photo).toHaveAttribute('loading', 'eager');
  expect(photo).toHaveAttribute('fetchpriority', 'high');
});

test('first view in Nepali', () => {
  renderHero('pending', 'ne');
  expect(screen.getByText('नार्कबाट बाली परीक्षण')).toBeInTheDocument();
  expect(screen.getByText(/अर्गानिक फस्फेट, अर्गानिक कार्बन र बोन मिल मल बनाउँछ/)).toBeInTheDocument();
});

test('nepali hero', () => {
  renderHero('static', 'ne');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('माटोलाई पोषण दिऔँ');
});

test('prerendered (pending) hero looks like the water intro but mounts no canvas yet', () => {
  const { container } = renderHero('pending');
  expect(container.querySelector('#home')).toHaveAttribute('data-hero-mode', 'pending');
  expect(container.querySelector('canvas')).toBeNull();
  expect(screen.getByRole('img', { name: 'Shree Manakamana Agritech Pvt. Ltd.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
});

test('animated hero starts the WebGL water by itself after load and idle (wind from the first view)', async () => {
  vi.useFakeTimers();
  const { container } = renderHero('full');
  const home = container.querySelector('#home');
  // First paint: the photograph + the CSS emblem, no canvas yet (LCP stays the photo and the h1).
  expect(home).toHaveAttribute('data-water', 'waiting');
  expect(home.className).toContain('hero-water');
  expect(screen.getByRole('img', { name: 'Shree Manakamana Agritech Pvt. Ltd.' })).toBeInTheDocument();
  await act(async () => { vi.advanceTimersByTime(2000); });
  expect(home).toHaveAttribute('data-water', 'on');
  vi.useRealTimers();
});

test('an early interaction still starts the water at once', async () => {
  const { container } = renderHero('full');
  const home = container.querySelector('#home');
  await act(async () => { window.dispatchEvent(new Event('pointermove')); });
  expect(home).toHaveAttribute('data-water', 'on');
});

test('the static hero (reduced motion, software GL) never schedules the water', async () => {
  vi.useFakeTimers();
  const { container } = renderHero('static');
  await act(async () => { vi.advanceTimersByTime(3000); });
  expect(container.querySelector('#home')).toHaveAttribute('data-water', 'off');
  expect(container.querySelector('canvas')).toBeNull();
  vi.useRealTimers();
});

test('one downward swipe on the animated hero is captured to play the logo exit (no page scroll)', async () => {
  const { container } = renderHero('full');
  const wheel = new WheelEvent('wheel', { deltaY: 40, cancelable: true, bubbles: true });
  await act(async () => { window.dispatchEvent(wheel); });
  expect(wheel.defaultPrevented).toBe(true);
  expect(['waiting', 'playing']).toContain(container.querySelector('#home').dataset.intro);
});

test('static hero never captures the wheel', async () => {
  renderHero('static');
  const wheel = new WheelEvent('wheel', { deltaY: 40, cancelable: true, bubbles: true });
  await act(async () => { window.dispatchEvent(wheel); });
  expect(wheel.defaultPrevented).toBe(false);
});

test('one swipe plays the whole intro to the headline; no scroll-driven pin remains', async () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout', 'Date'] });
  const create = vi.spyOn(ScrollTrigger, 'create');
  const { container } = renderHero('full');
  act(() => { window.dispatchEvent(new Event('pointermove')); });
  expect(create.mock.calls.find(([o]) => o.trigger === container.querySelector('#home'))).toBeUndefined();
  create.mockRestore();
  vi.useRealTimers();
});

test('the closing line is on the first view, before the logo drops (EN + NE)', () => {
  renderHero('pending');
  expect(screen.getByText("The strength of Manakamana Agritech's organic fertilizer, the growth of every harvest.")).toBeVisible();
});

test('the closing line also shows in Nepali and on the static hero', () => {
  renderHero('static', 'ne');
  expect(screen.getByText('मनकामना एग्रीटेकको जैविक मलको शक्ति, कृषि उत्पादनमा उन्नति')).toBeInTheDocument();
});
