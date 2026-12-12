import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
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
