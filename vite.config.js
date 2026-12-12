import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.js'],
    include: ['src/**/*.test.{js,jsx}', 'scripts/**/*.test.js'],
    // Build-output checks need a fresh dist/: run them with npm run test:build.
    exclude: process.env.TEST_BUILD ? [] : ['scripts/__tests__/built-html.test.js', '**/node_modules/**'],
    css: false,
  },
});
