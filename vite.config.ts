import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Il sito è servito da GitHub Pages su /track-and-planet/
export default defineConfig({
  base: '/track-and-planet/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 60_000,
  },
});
