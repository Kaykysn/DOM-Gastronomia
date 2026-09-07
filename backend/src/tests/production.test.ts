import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

describe('Configuração de produção', () => {
  const fixtureEnv = () => ({
    ...process.env, NODE_ENV: 'production', DATABASE_URL: 'postgresql://test:test@localhost:59999/test',
    JWT_SECRET: randomBytes(48).toString('base64'), CORS_ALLOWED_ORIGINS: 'https://site.example.test',
    CLOUDINARY_CLOUD_NAME: 'fixture', CLOUDINARY_API_KEY: 'fixture', CLOUDINARY_API_SECRET: 'fixture',
    UPLOAD_PROVIDER: 'cloudinary', COOKIE_DOMAIN: '',
  });
  it('cookie de produção exige Secure, HttpOnly e SameSite Strict', () => {
    const child = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e',
      "import { clearSessionCookie } from './src/middleware/auth.ts'; clearSessionCookie({clearCookie: (_name, options) => console.log(JSON.stringify(options))});"
    ], { encoding: 'utf8', env: fixtureEnv() });
    expect(child.status, child.stderr).toBe(0);
    expect(JSON.parse(child.stdout)).toMatchObject({ secure: true, httpOnly: true, sameSite: 'strict', path: '/' });
  });
  it.each([
    { UPLOAD_PROVIDER: 'mock' },
    { JWT_SECRET: 'troque-este-segredo-antes-de-publicar' },
    { CORS_ALLOWED_ORIGINS: '*' },
    { CORS_ALLOWED_ORIGINS: 'http://site.example.test' },
    { JWT_EXPIRES_IN: '0s' },
  ])('recusa configuração insegura: %j', override => {
    const child = spawnSync(process.execPath, ['--import', 'tsx', './src/config/env.ts'],
      { encoding: 'utf8', env: { ...fixtureEnv(), ...override } });
    expect(child.status).toBe(1);
    expect(child.stderr).toContain('Configuração inválida');
    expect(child.stderr).not.toContain('postgresql://test:test');
  });
});
