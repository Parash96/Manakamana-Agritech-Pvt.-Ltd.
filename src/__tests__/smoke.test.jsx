import { render } from '@testing-library/react';
import { test, expect } from 'vitest';
import App from '../App.jsx';

test('renders App without crashing', () => {
  render(<App />);
  expect(document.querySelector('main')).toBeTruthy();
});
