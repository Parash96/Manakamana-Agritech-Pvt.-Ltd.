import { test, expect, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import Cursor from '../motion/Cursor.jsx';

const real = window.matchMedia;
const env = ({ fine, reduced }) => {
  window.matchMedia = (q) => ({ matches: (q.includes('fine') && fine) || (q.includes('reduce') && reduced), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
};
afterEach(() => {
  window.matchMedia = real;
  document.documentElement.classList.remove('has-cursor');
});

test('mouse: a dot on the hotspot, a ring and one trail canvas; the native cursor is hidden', () => {
  env({ fine: true, reduced: false });
  const { container } = render(<Cursor />);
  expect(container.querySelector('.cursor-dot')).toBeInTheDocument();
  expect(container.querySelector('.cursor-ring')).toBeInTheDocument();
  expect(container.querySelectorAll('canvas')).toHaveLength(1);
  expect(container.querySelector('.seed-svg')).toBeNull();
  expect(document.documentElement).toHaveClass('has-cursor');
});

test('states follow the element under the pointer: bloom on links, drag on handles, native on fields', async () => {
  env({ fine: true, reduced: false });
  const { container } = render(
    <div>
      <a href="#x" id="l">link</a>
      <div data-cursor="drag" id="d">drag</div>
      <input id="i" />
      <Cursor />
    </div>,
  );
  const ring = container.querySelector('.cursor-ring-box');
  const over = (id) => act(() => { container.querySelector(id).dispatchEvent(new Event('pointerover', { bubbles: true })); });
  await over('#l');
  expect(ring.dataset.state).toBe('hover');
  await over('#d');
  expect(ring.dataset.state).toBe('drag');
  await over('#i');
  expect(ring.dataset.state).toBe('native');
});

test('no custom cursor on touch or under reduced motion', () => {
  env({ fine: false, reduced: false });
  const a = render(<Cursor />);
  expect(a.container.querySelector('.trail-cursor')).toBeNull();
  a.unmount();
  env({ fine: true, reduced: true });
  const b = render(<Cursor />);
  expect(b.container.querySelector('.trail-cursor')).toBeNull();
});
