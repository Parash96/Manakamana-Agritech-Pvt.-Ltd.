import { describe, it, expect } from 'vitest';
import { buildOrderMessage, whatsappOrderUrl, mailtoOrderUrl } from '../cart/orderMessage.js';

const lines = [
  { productId: 'phosphate', packKey: '5 kg', qty: 2 },
  { productId: 'bonemeal', packKey: 'standard', qty: 1 },
];
const customer = { name: 'Ram & Sita #2', phone: '+9779801234567', address: 'Ward 4, Dibyanagar\nnear the school', district: 'Chitwan', note: '' };

describe('order message', () => {
  it('lists every line with pack, quantity and price; unpriced lines say so', () => {
    const msg = buildOrderMessage({ lines, customer, lang: 'en' });
    expect(msg).toContain('Organic Phosphate Fertilizer');
    expect(msg).toContain('5 kg × 2');
    expect(msg).toContain('Bone Meal');
    expect(msg).toContain('Price on request');
    expect(msg).toMatch(/Estimated total: Rs\.? [\d,]+/);
    expect(msg).toContain('+ items priced on confirmation');
    expect(msg).toContain('Ram & Sita #2');
    expect(msg).toContain('Ward 4, Dibyanagar\nnear the school');
    expect(msg).toContain('Chitwan');
    expect(msg).not.toContain('Note:');
  });

  it('is written in Nepali on the Nepali page, with Devanagari digits in amounts', () => {
    const msg = buildOrderMessage({ lines, customer: { ...customer, note: 'बिहान ल्याइदिनुहोला' }, lang: 'ne' });
    expect(msg).toContain('अर्गानिक फस्फेट मल');
    expect(msg).toContain('बिहान ल्याइदिनुहोला');
    expect(msg).toMatch(/रु\. [०-९,]+/);
    expect(msg).toContain('मूल्य सोधेर');
  });

  it('includes both product names so the team reads it either way', () => {
    const msg = buildOrderMessage({ lines, customer, lang: 'en' });
    expect(msg).toContain('अर्गानिक फस्फेट मल');
  });

  it('wa.me link carries the whole text, encoded (&, #, newlines and Devanagari survive)', () => {
    const msg = buildOrderMessage({ lines, customer, lang: 'ne' });
    const url = whatsappOrderUrl('9779801069699', msg);
    expect(url.startsWith('https://wa.me/9779801069699?text=')).toBe(true);
    const text = new URL(url).searchParams.get('text');
    expect(text).toBe(msg);
    expect(url.split('?text=')[1]).not.toMatch(/[#\n ]/);
    expect(url.split('?text=')[1]).not.toContain('&');
  });

  it('mailto fallback encodes subject and body', () => {
    const msg = buildOrderMessage({ lines, customer, lang: 'en' });
    const url = mailtoOrderUrl('a@b.com', 'New order', msg);
    expect(url.startsWith('mailto:a@b.com?subject=New%20order&body=')).toBe(true);
    expect(decodeURIComponent(url.split('&body=')[1])).toBe(msg);
  });
});
