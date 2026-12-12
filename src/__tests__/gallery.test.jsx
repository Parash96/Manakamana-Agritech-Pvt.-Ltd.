import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Gallery from '../sections/Gallery.jsx';
import site from '../config/site.config.js';

test('lightbox opens, ArrowRight advances, Escape closes and restores focus', async () => {
  const user = userEvent.setup();
  render(<I18nProvider lang="en"><Gallery /></I18nProvider>);
  const buttons = screen.getAllByRole('button', { name: /Open image/ });
  expect(buttons).toHaveLength(site.gallery.items.length);
  await user.click(buttons[0]);
  const dialog = screen.getByRole('dialog');
  const altOf = (name) => site.images[name].alt.en;
  expect(dialog.querySelector('img')).toHaveAttribute('alt', altOf(site.gallery.items[0]));
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('alt', altOf(site.gallery.items[1]));
  await user.keyboard('{ArrowLeft}{ArrowLeft}');
  expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('alt', altOf(site.gallery.items.at(-1)));
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(buttons[0]).toHaveFocus();
});
