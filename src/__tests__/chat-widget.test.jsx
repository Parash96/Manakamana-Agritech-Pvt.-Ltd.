import { test, expect, beforeEach } from 'vitest';
import { render, screen, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import ChatWidget from '../chat/ChatWidget.jsx';
import { openChat } from '../chat/chatBus.js';
import { clearChat } from '../chat/storage.js';

const GREETING = 'Namaste! 🙏 Welcome to Manakamana Agritech. Thank you for your interest in our organic fertilizers. How can we help you today?';

// typingDelay=0 keeps tests fast; the real widget waits 600–900 ms per bot message.
const setup = (lang = 'en') => {
  const user = userEvent.setup();
  render(<I18nProvider lang={lang}><ChatWidget typingDelay={0} /></I18nProvider>);
  return user;
};

beforeEach(() => clearChat());

test('the launcher opens the chat with the greeting', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  expect(await screen.findByText(GREETING)).toBeInTheDocument();
  expect(screen.getByRole('dialog', { name: 'Krishi Sathi' })).toBeInTheDocument();
  for (const q of ['Organic Phosphate', 'Organic Carbon', 'Bone Meal', 'Price / Bulk Order', 'Become a Dealer', 'Talk to a Person']) {
    expect(screen.getByRole('button', { name: q })).toBeInTheDocument();
  }
});

test('openChat with a product opens with it preselected', async () => {
  setup();
  act(() => openChat({ product: 'bonemeal' }));
  expect(await screen.findByText('Great choice. Who is it for?')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'For my farm' })).toBeInTheDocument();
});

test('Escape minimises and returns focus to the launcher', async () => {
  const user = setup();
  const launcher = screen.getByRole('button', { name: 'Open Krishi Sathi chat' });
  await user.click(launcher);
  await screen.findByText(GREETING);
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(launcher).toHaveFocus();
});

test('minimise keeps the conversation, close starts fresh', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  await user.click(await screen.findByRole('button', { name: 'Organic Carbon' }));
  await screen.findByText('Great choice. Who is it for?');
  await user.click(screen.getByRole('button', { name: 'Minimize chat' }));
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  expect(screen.getByText('Great choice. Who is it for?')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Close chat' }));
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  expect(screen.queryByText('Great choice. Who is it for?')).toBeNull();
  expect(await screen.findByText(GREETING)).toBeInTheDocument();
});

test('completing the flow offers WhatsApp with the summary and Messenger', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  await user.click(await screen.findByRole('button', { name: 'Organic Phosphate' }));
  await user.click(await screen.findByRole('button', { name: 'For my farm' }));
  const input = await screen.findByRole('textbox', { name: 'Type your answer' });
  for (const answer of ['50 kg', 'Ram', '9801069699', 'Chitwan']) {
    await user.type(input, `${answer}{Enter}`);
  }
  expect(await screen.findByText('Thank you, Ram! Our team will contact you shortly.')).toBeInTheDocument();
  const wa = screen.getByRole('link', { name: 'Continue on WhatsApp' });
  expect(wa.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/9779801069699\?text=/);
  expect(decodeURIComponent(wa.getAttribute('href'))).toContain('Name: Ram');
  expect(screen.getByRole('link', { name: 'Message us on Facebook' })).toHaveAttribute('href', 'https://m.me/manakamanaagritech');
});

test('Talk to a Person shows the phone link directly', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Open Krishi Sathi chat' }));
  await user.click(await screen.findByRole('button', { name: 'Talk to a Person' }));
  const dialog = screen.getByRole('dialog');
  expect(await within(dialog).findByRole('link', { name: 'Call +977 9801069699' })).toHaveAttribute('href', 'tel:+9779801069699');
});

test('nepali greeting', async () => {
  const user = setup('ne');
  await user.click(screen.getByRole('button', { name: 'कृषि साथी च्याट खोल्नुहोस्' }));
  expect(await screen.findByText(/नमस्ते! 🙏 मनकामना एग्रीटेकमा स्वागत छ/)).toBeInTheDocument();
});
