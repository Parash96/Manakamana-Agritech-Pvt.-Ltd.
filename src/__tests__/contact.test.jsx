import { test, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Contact from '../sections/Contact.jsx';
import site from '../config/site.config.js';

const wrap = (props = {}) => render(<I18nProvider lang="en"><Contact {...props} /></I18nProvider>);
afterEach(() => { site.contact.formspreeId = ''; });

test('shows address, phone, WhatsApp and email', () => {
  wrap();
  expect(screen.getByText('Dibyanagar, Chitwan (Bharatpur), Nepal')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '+977 9801069699' })).toHaveAttribute('href', 'tel:+9779801069699');
  expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/9779801069699');
  expect(screen.getByRole('link', { name: 'manakamanaagritech@gmail.com' })).toHaveAttribute('href', 'mailto:manakamanaagritech@gmail.com');
});

test('form fields have visible labels', () => {
  wrap();
  for (const l of ['Name', 'Phone', 'Location / District', 'Product of interest', 'Quantity', 'Message']) {
    expect(screen.getByLabelText(l)).toBeInTheDocument();
  }
});

test('errors appear under the empty name and invalid phone fields', async () => {
  const user = userEvent.setup();
  wrap();
  await user.type(screen.getByLabelText('Phone'), '123');
  await user.click(screen.getByRole('button', { name: 'Send Inquiry' }));
  expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Please fill this in.');
  expect(screen.getByLabelText('Phone')).toHaveAccessibleDescription('Please enter a valid phone number, e.g. 98XXXXXXXX.');
  expect(screen.getByLabelText('Name')).toHaveFocus();
});

test('without a Formspree id a valid form opens the email app with the inquiry', async () => {
  const user = userEvent.setup();
  const navigate = vi.fn();
  wrap({ navigate });
  await user.type(screen.getByLabelText('Name'), 'Hari');
  await user.type(screen.getByLabelText('Phone'), '9841234567');
  await user.type(screen.getByLabelText('Location / District'), 'Nawalpur');
  await user.selectOptions(screen.getByLabelText('Product of interest'), 'carbon');
  await user.click(screen.getByRole('button', { name: 'Send Inquiry' }));
  const url = navigate.mock.calls[0][0];
  expect(url.startsWith('mailto:manakamanaagritech@gmail.com?subject=')).toBe(true);
  expect(decodeURIComponent(url)).toContain('Hari');
  expect(decodeURIComponent(url)).toContain('Organic Carbon Fertilizer');
  expect(screen.getByRole('status')).toHaveTextContent('Your email app will open');
});

test('with a Formspree id it posts and confirms only after success', async () => {
  site.contact.formspreeId = 'abc';
  const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 200 });
  const user = userEvent.setup();
  wrap({ fetchImpl });
  await user.type(screen.getByLabelText('Name'), 'Hari');
  await user.type(screen.getByLabelText('Phone'), '9841234567');
  await user.type(screen.getByLabelText('Location / District'), 'Nawalpur');
  await user.click(screen.getByRole('button', { name: 'Send Inquiry' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Thank you! Our team will contact you shortly.');
  expect(fetchImpl).toHaveBeenCalledOnce();
});

test('a failed send says so and keeps the form filled', async () => {
  site.contact.formspreeId = 'abc';
  const fetchImpl = vi.fn().mockRejectedValue(new TypeError('offline'));
  const user = userEvent.setup();
  wrap({ fetchImpl });
  await user.type(screen.getByLabelText('Name'), 'Hari');
  await user.type(screen.getByLabelText('Phone'), '9841234567');
  await user.type(screen.getByLabelText('Location / District'), 'Nawalpur');
  await user.click(screen.getByRole('button', { name: 'Send Inquiry' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('We could not send that.');
  expect(screen.getByLabelText('Name')).toHaveValue('Hari');
});

test('map iframe is not loaded until the section approaches', () => {
  wrap();
  expect(document.querySelector('iframe')).toBeNull();
});
