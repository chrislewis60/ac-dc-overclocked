import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'apps/api/tests/**/*.test.ts',
      'apps/web/tests/**/*.test.tsx',
      'packages/shared/**/*.test.ts',
      'tests/**/*.test.ts',
    ],
    coverage: {
      reporter: ['text', 'lcov'],
      include: ['apps/api/src/**/*.ts', 'packages/shared/src/**/*.ts'],
    },
  },
});
