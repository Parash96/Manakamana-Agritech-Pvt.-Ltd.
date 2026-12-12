import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Emblem, { emblemSvgString } from '../components/Emblem.jsx';

const GROUPS = ['ring', 'text', 'temple', 'wheat-left', 'wheat-centre', 'wheat-right', 'dots', 'nepal'];

test('renders an accessible image named after the company', () => {
  render(<Emblem />);
  expect(screen.getByRole('img', { name: 'Shree Manakamana Agritech Pvt. Ltd.' })).toBeInTheDocument();
});

test('contains all eight layer groups for the dissolve', () => {
  const { container } = render(<Emblem />);
  for (const id of GROUPS) expect(container.querySelector(`[data-layer="${id}"]`), id).toBeTruthy();
});

test('raw svg string is self-contained (no external fonts or text nodes)', () => {
  expect(emblemSvgString).toMatch(/^<svg[^>]+viewBox="0 0 720 720"/);
  expect(emblemSvgString).not.toMatch(/<text|font-family|url\(http/);
});
