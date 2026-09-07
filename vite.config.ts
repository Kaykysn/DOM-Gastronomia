import { createHash } from 'node:crypto';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const publicEnv = loadEnv(mode, process.cwd(), 'VITE_');
  const forbidden = Object.keys(publicEnv).filter(key => /SECRET|PASSWORD|TOKEN|PRIVATE|DATABASE|API_KEY/i.test(key));
  if (forbidden.length) throw new Error('Variáveis privadas não podem usar VITE_: ' + forbidden.join(', '));
  const configured = publicEnv.VITE_API_BASE_URL;
  let apiOrigin = '';
  if (configured) {
    const url = new URL(configured);
    const local = ['localhost', '127.0.0.1'].includes(url.hostname);
    if (url.username || url.password || url.search || url.hash || !['http:', 'https:'].includes(url.protocol) ||
        (url.protocol !== 'https:' && !local) || (url.pathname !== '/' && url.pathname !== '')) {
      throw new Error('VITE_API_BASE_URL deve ser uma origem HTTPS sem senha, caminho ou query (HTTP apenas para localhost).');
    }
    apiOrigin = url.origin;
  }
  const security: Plugin = {
    name: 'dom-production-security',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
          .filter(match => match[1].trim())
          .map(match => "'sha256-" + createHash('sha256').update(match[1]).digest('base64') + "'");
        const policy = [
          "default-src 'self'", "script-src 'self' " + hashes.join(' '),
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' data: blob: https://images.unsplash.com https://res.cloudinary.com",
          "connect-src 'self' " + apiOrigin,
          "object-src 'none'", "base-uri 'none'", "form-action 'self'",
        ].join('; ');
        return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' }];
      },
    },
  };
  return {
    plugins: [react(), tailwindcss(), security],
    build: { sourcemap: false },
    server: { host: 'localhost', fs: { strict: true, deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/backend/**', '**/.git/**'] } },
  };
});
