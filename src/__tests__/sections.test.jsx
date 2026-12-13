import { test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from '../i18n/I18nProvider.jsx';
import Problem from '../sections/Problem.jsx';
import Solution from '../sections/Solution.jsx';
import Features from '../sections/Features.jsx';
import About from '../sections/About.jsx';
import WhyOrganic from '../sections/WhyOrganic.jsx';
import FinalCta from '../sections/FinalCta.jsx';
import Testimonials from '../sections/Testimonials.jsx';
import * as bus from '../chat/chatBus.js';
import site from '../config/site.config.js';
import { useReveal } from '../motion/useReveal.js';

const wrap = (ui, lang = 'en') => render(<I18nProvider lang={lang}>{ui}</I18nProvider>);

test('problem renders the heading and only stats with a value, each linking its source', () => {
  const original = site.problem.stats[2].value;
  site.problem.stats[2].value = null;
  wrap(<Problem />);
  expect(screen.getByRole('heading', { level: 2, name: "Chemical fertilizers are exhausting Nepal's soil." })).toBeInTheDocument();
  expect(screen.getAllByTestId('stat')).toHaveLength(2);
  expect(screen.getAllByRole('link', { name: /Source/ })[0]).toHaveAttribute('href', site.problem.stats[0].source);
  site.problem.stats[2].value = original;
});

test('solution names NARC and the slogan', () => {
  wrap(<Solution />);
  expect(screen.getByRole('heading', { level: 2, name: 'We found a better way: back to nature.' })).toBeInTheDocument();
  expect(screen.getByText('Crop-tested by NARC')).toBeInTheDocument();
});

test('features show the six tiles in order', () => {
  wrap(<Features />);
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
    '100% Organic', 'Improves Soil Health', 'Boosts Microbial Activity', 'Safe for Farmers & Livestock', 'Made in Nepal', 'Eco-friendly Production',
  ]);
});

test('about shows mission and vision', () => {
  wrap(<About />);
  expect(screen.getByRole('heading', { name: 'Mission' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Vision' })).toBeInTheDocument();
});

test('why organic: comparison table and a native (keyboard-operable) before/after slider', () => {
  wrap(<WhyOrganic />);
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.getAllByRole('row')).toHaveLength(site.whyOrganic.rows.length + 1);
  const slider = screen.getByRole('slider', { name: 'Compare barren and fertile land' });
  expect(slider).toHaveValue('50');
  expect(slider).toHaveAttribute('type', 'range'); // browsers give native arrow-key control
  fireEvent.change(slider, { target: { value: '70' } });
  expect(slider).toHaveValue('70');
  expect(document.querySelector('[style*="clip-path"]').style.clipPath).toMatch(/70%\)$/);
});

test('final CTA buttons open the chat', async () => {
  const spy = vi.spyOn(bus, 'openChat');
  const user = userEvent.setup();
  wrap(<FinalCta />);
  await user.click(screen.getByRole('button', { name: 'Request a Quote' }));
  expect(spy).toHaveBeenLastCalledWith({ intent: 'quote' });
  await user.click(screen.getByRole('button', { name: 'Talk to Our Team' }));
  expect(spy).toHaveBeenLastCalledWith({ intent: 'team' });
  spy.mockRestore();
});

test('testimonials render nothing while hidden', () => {
  const { container } = wrap(<Testimonials />);
  expect(container).toBeEmptyDOMElement();
});

function RevealProbe() {
  const ref = useReveal();
  return <div ref={ref} data-testid="probe">x</div>;
}
test('under reduced motion reveals leave content visible', () => {
  const mm = window.matchMedia;
  window.matchMedia = (q) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} });
  render(<RevealProbe />);
  expect(screen.getByTestId('probe').style.opacity).toBe('');
  window.matchMedia = mm;
});
