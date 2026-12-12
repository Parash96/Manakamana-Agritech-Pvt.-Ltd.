import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { t } from '../i18n/t.js';
import { I18nProvider, useLang } from '../i18n/I18nProvider.jsx';

test('t picks the requested language', () => {
  expect(t({ en: 'A', ne: 'आ' }, 'ne')).toBe('आ');
});
test('t falls back to English', () => {
  expect(t({ en: 'A' }, 'ne')).toBe('A');
});
test('t returns plain strings unchanged', () => {
  expect(t('plain', 'ne')).toBe('plain');
});
test('t fills {vars}', () => {
  expect(t({ en: 'Thank you, {name}!' }, 'en', { name: 'Ram' })).toBe('Thank you, Ram!');
});

function Probe() {
  const { lang, t: tr, otherLangHref } = useLang();
  return <p>{lang}|{tr({ en: 'Hi', ne: 'नमस्ते' })}|{otherLangHref}</p>;
}
test('provider exposes lang, t and the other language href', () => {
  render(<I18nProvider lang="ne"><Probe /></I18nProvider>);
  expect(screen.getByText('ne|नमस्ते|/')).toBeInTheDocument();
});
test('english page links to /ne/', () => {
  render(<I18nProvider lang="en"><Probe /></I18nProvider>);
  expect(screen.getByText('en|Hi|/ne/')).toBeInTheDocument();
});
