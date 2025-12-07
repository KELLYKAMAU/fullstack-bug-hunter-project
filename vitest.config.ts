import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/BUG-HUNTER/**', // Exclude frontend directory
      '**/tests/e2e/**', // Exclude Playwright e2e tests (they're in tests/e2e)
    ],
  },
});

