import { test, expect, vi } from 'vitest';
import { whatsappUrl, inquirySummary, submitInquiry } from '../chat/handoff.js';

const data = { name: 'राम & Co #1 🙏', buyerType: 'farm', product: 'phosphate', quantity: '50 kg\n(2 bags)', location: 'Chitwan', phone: '+9779801069699' };

test('whatsapp url targets the owner number and round-trips unicode, &, #, emoji, newlines', () => {
  const url = whatsappUrl(data, 'en');
  expect(url.startsWith('https://wa.me/9779801069699?text=')).toBe(true);
  const text = decodeURIComponent(url.split('?text=')[1]);
  expect(text).toContain('राम & Co #1 🙏');
  expect(text).toContain('50 kg\n(2 bags)');
  expect(text).toContain('Organic Phosphate Fertilizer');
  expect(text).toContain('For my farm');
  expect(text).toContain('+9779801069699');
});

test('summary is written in the chosen language', () => {
  expect(inquirySummary(data, 'ne')).toContain('अर्गानिक फस्फेट मल');
});

test('submitInquiry without an endpoint id reports no-endpoint and never calls fetch', async () => {
  const fetchImpl = vi.fn();
  expect(await submitInquiry(data, { formspreeId: '', fetchImpl })).toEqual({ ok: false, reason: 'no-endpoint' });
  expect(fetchImpl).not.toHaveBeenCalled();
});

test('submitInquiry reports network failure', async () => {
  const fetchImpl = vi.fn().mockRejectedValue(new TypeError('offline'));
  expect(await submitInquiry(data, { formspreeId: 'abc', fetchImpl })).toEqual({ ok: false, reason: 'network' });
});

test('submitInquiry reports http errors', async () => {
  const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 500 });
  expect(await submitInquiry(data, { formspreeId: 'abc', fetchImpl })).toEqual({ ok: false, reason: 'http' });
});

test('submitInquiry posts JSON to formspree and reports success', async () => {
  const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 200 });
  expect(await submitInquiry(data, { formspreeId: 'abc', fetchImpl })).toEqual({ ok: true });
  const [url, init] = fetchImpl.mock.calls[0];
  expect(url).toBe('https://formspree.io/f/abc');
  expect(init.method).toBe('POST');
  expect(JSON.parse(init.body)).toMatchObject({ name: data.name, phone: data.phone, product: 'Organic Phosphate Fertilizer' });
});
