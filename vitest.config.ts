import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    setupFiles: ['./tests/setup.ts'],
    env: { VITE_API_BASE_URL: 'http://localhost:3333' },
    testTimeout: 10000,
    restoreMocks: true,
  },
});
