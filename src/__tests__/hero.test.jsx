import { test, expect, vi } from 'vitest';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { render, screen, act } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Hero from '../components/Hero.jsx';

const renderHero = (mode, lang = 'en') => render(<I18nProvider lang={lang}><Hero initialMode={mode} /></I18nProvider>);

test('static hero shows the headline, subhead and Explore Products without a canvas', () => {
  const { container } = renderHero('static');
  expect(screen.getByRole('heading', { level: 1, name: 'Nourish the Soil. Naturally.' })).toBeVisible();
  expect(screen.getByText('100% organic fertilizers made in Chitwan, Nepal.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Explore Products' })).toHaveAttribute('href', '#products');
  expect(container.querySelector('canvas')).toBeNull();
  expect(container.querySelector('#home')).toHaveAttribute('data-hero-mode', 'static');
});

test('animated hero keeps the headline in the DOM and offers Skip intro', () => {
  renderHero('full');
  expect(screen.getByRole('heading', { level: 1, name: 'Nourish the Soil. Naturally.' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Skip intro' })).toHaveAttribute('href', '#problem');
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

test('animated hero waits for the first interaction before starting WebGL', async () => {
  const { container } = renderHero('full');
  const home = container.querySelector('#home');
  expect(home).toHaveAttribute('data-water', 'waiting');
  // At rest it already shows still water + the emblem (CSS), so nothing looks missing.
  expect(home.className).toContain('hero-water');
  expect(screen.getByRole('img', { name: 'Shree Manakamana Agritech Pvt. Ltd.' })).toBeInTheDocument();
  await act(async () => { window.dispatchEvent(new Event('pointermove')); });
  expect(home).toHaveAttribute('data-water', 'on');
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

test('after the logo exit, soil, roots and headline still follow the scroll (pinned hero)', () => {
  const create = vi.spyOn(ScrollTrigger, 'create');
  const { container } = renderHero('full');
  // not at load (that would delay the first paint), only once the visitor interacts
  expect(create.mock.calls.find(([o]) => o.trigger === container.querySelector('#home'))).toBeUndefined();
  act(() => { window.dispatchEvent(new Event('pointermove')); });
  const call = create.mock.calls.find(([o]) => o.trigger === container.querySelector('#home'));
  expect(call).toBeTruthy();
  expect(call[0].pin).toBe(true);
  expect(call[0].scrub).toBeTruthy();
  create.mockRestore();
});
