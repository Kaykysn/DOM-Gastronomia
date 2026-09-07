import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts'],
    globalSetup: ['./tests/integration/database.ts'],
    setupFiles: ['./tests/integration/environment.ts'],
    env: {
      NODE_ENV: 'test', JWT_SECRET: 'segredo-exclusivo-de-testes-com-mais-de-32-caracteres',
      CORS_ALLOWED_ORIGINS: 'http://localhost:5173', UPLOAD_PROVIDER: 'mock',
      TRUST_PROXY_HOPS: '0',
    },
    fileParallelism: false,
    testTimeout: 20000, hookTimeout: 60000,
  },
});
