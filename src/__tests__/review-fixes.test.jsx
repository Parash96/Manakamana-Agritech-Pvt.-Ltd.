// Regression tests for the final whole-branch review findings.
import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Modal from '../components/Modal.jsx';
import Hero from '../components/Hero.jsx';
import ChatWidget from '../chat/ChatWidget.jsx';
import { openChat } from '../chat/chatBus.js';
import { clearChat } from '../chat/storage.js';
import { heroMode } from '../hero/capabilities.js';
import site from '../config/site.config.js';

beforeEach(() => clearChat());
afterEach(() => {
  site.contact.formspreeId = '';
  vi.restoreAllMocks();
});

// #1 Lenis cancels wheel/touch while stopped unless the target opts out.
test('modal panel scrolls natively while Lenis is stopped', () => {
  render(<Modal onClose={() => {}} label="x"><p>content</p></Modal>);
  expect(screen.getByRole('dialog')).toHaveAttribute('data-lenis-prevent');
});

// #2 Wheel over the chat history must scroll the history, not the page.
test('chat message list opts out of Lenis', async () => {
  const user = userEvent.setup();
  render(<I18nProvider lang="en"><ChatWidget typingDelay={0} /></I18nProvider>);
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  expect(document.querySelector('[aria-live="polite"][aria-relevant="additions"]')).toHaveAttribute('data-lenis-prevent');
});

// #3 Arriving at /#contact (or a restored scroll position) must not insert a 300vh pin above the target.
test('a deep link or restored scroll gets the static hero', () => {
  expect(heroMode({ reducedMotion: false, webgl: true, isMobile: false, deepLinked: true })).toBe('static');
  expect(heroMode({ reducedMotion: false, webgl: true, isMobile: true, deepLinked: true })).toBe('static');
  expect(heroMode({ reducedMotion: false, webgl: true, isMobile: false, deepLinked: false })).toBe('full');
});

// #4 Falling back to static removes the pin spacer: every other trigger must be recomputed.
test('WebGL failure falls back to static and refreshes ScrollTrigger', async () => {
  const refresh = vi.spyOn(ScrollTrigger, 'refresh');
  const { container } = render(<I18nProvider lang="en"><Hero initialMode="full" /></I18nProvider>);
  await act(async () => { window.dispatchEvent(new Event('pointermove')); });
  await waitFor(() => expect(container.querySelector('#home')).toHaveAttribute('data-hero-mode', 'static'));
  await waitFor(() => expect(refresh).toHaveBeenCalled());
});

// #5 (v2) The headline is part of the first view now: visible and usable from the start.
test('animated hero shows the h1 and the main button from the first frame', () => {
  render(<I18nProvider lang="en"><Hero initialMode="full" /></I18nProvider>);
  const layer = document.getElementById('hero-title').parentElement;
  expect(layer).not.toHaveClass('invisible');
  expect(layer).not.toHaveClass('opacity-0');
  expect(layer.style.opacity).toBe('');
  expect(screen.getByRole('link', { name: 'Explore Products' })).not.toHaveClass('pointer-events-none');
});

const completeFlow = async (user, name) => {
  await user.click(await screen.findByRole('button', { name: 'For my farm' }));
  const input = await screen.findByRole('textbox', { name: 'Type your answer' });
  for (const answer of ['50 kg', name, '9801069699', 'Chitwan']) await user.type(input, `${answer}{Enter}`);
  await screen.findByText(`Thank you, ${name}! Our team will contact you shortly.`);
};

// #6 A second inquiry started from "Inquire Now" after a finished one must be sent too.
test('a second inquiry after a completed one is also submitted', async () => {
  site.contact.formspreeId = 'abc';
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200 });
  const user = userEvent.setup();
  render(<I18nProvider lang="en"><ChatWidget typingDelay={0} /></I18nProvider>);
  act(() => openChat({ product: 'phosphate' }));
  await completeFlow(user, 'Ram');
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  act(() => openChat({ product: 'carbon' }));
  await completeFlow(user, 'Sita');
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
});

// #7 When nothing reached the team, the visitor is told to send it on WhatsApp.
test('a failed or impossible email hand-off asks the visitor to send it on WhatsApp', async () => {
  const user = userEvent.setup();
  render(<I18nProvider lang="en"><ChatWidget typingDelay={0} /></I18nProvider>);
  act(() => openChat({ product: 'phosphate' }));
  await completeFlow(user, 'Ram'); // no Formspree ID configured
  expect(await screen.findByText(/not reached our team yet/)).toBeInTheDocument();
  expect(screen.queryByText('Want a faster reply? Continue the conversation here:')).toBeNull();
});

test('a successful email hand-off keeps the normal wording', async () => {
  site.contact.formspreeId = 'abc';
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200 });
  const user = userEvent.setup();
  render(<I18nProvider lang="en"><ChatWidget typingDelay={0} /></I18nProvider>);
  act(() => openChat({ product: 'phosphate' }));
  await completeFlow(user, 'Ram');
  expect(await screen.findByText('Want a faster reply? Continue the conversation here:')).toBeInTheDocument();
  expect(screen.queryByText(/not reached our team yet/)).toBeNull();
});
