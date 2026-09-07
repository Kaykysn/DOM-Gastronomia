import { readFile, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const root = resolve('dist');
async function files(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    result.push(...(entry.isDirectory() ? await files(path) : [path]));
  }
  return result;
}
const entries = await files(root);
for (const path of entries) {
  const name = relative(root, path);
  assert(!/(^|[\/\\])(?:backend|node_modules|\.env(?:\..*)?)([\/\\]|$)|\.map$/i.test(name), 'Arquivo privado ou source map no build: ' + name);
  if (!/\.(?:js|json|html|css)$/i.test(name)) continue;
  const text = await readFile(path, 'utf8');
  assert(!/DATABASE_URL|JWT_SECRET|CLOUDINARY_API_SECRET|SEED_ADMIN_PASSWORD|postgres(?:ql)?:\/\/|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text),
    'Referência privada inesperada no build: ' + name);
}
const html = await readFile(resolve(root, 'index.html'), 'utf8');
assert(html.includes('Content-Security-Policy'), 'CSP ausente no HTML');
const policy = (html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1] ?? '')
  .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
assert(policy.includes("script-src 'self'"), 'Scripts sem restrição de origem');
assert(!policy.includes("script-src 'self' 'unsafe-inline'"), 'Scripts inline sem hash');
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
  if (!match[1].trim()) continue;
  const hash = createHash('sha256').update(match[1]).digest('base64');
  assert(policy.includes("'sha256-" + hash + "'"), 'Script inline sem hash válido na CSP');
}
const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
assert(vercel.headers.some(rule => rule.headers.some(header => header.key === 'Content-Security-Policy' && header.value.includes("frame-ancestors 'none'"))),
  'Proteção contra incorporação ausente nos headers');
console.log('Build público verificado: ' + entries.length + ' arquivos; sem referências privadas detectadas, sem source maps, CSP consistente.');
