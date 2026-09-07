import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import sharp from 'sharp';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/lib/prisma.js';
import { hashPassword } from '../../src/utils/password.js';
import { env } from '../../src/config/env.js';
import { getStorageProvider } from '../../src/services/uploadService.js';
import { processStorageDeletions } from '../../src/services/storageCleanup.js';
import { logger } from '../../src/lib/logger.js';
import { seedMenu } from '../../prisma/seed.js';
import pino from 'pino';
import { Writable } from 'node:stream';
import { loggerOptions } from '../../src/lib/logger.js';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ORIGIN = 'http://localhost:5173';
const email = 'owner@example.test';
const password = 'SomenteTesteLocal123!';
let app: ReturnType<typeof createApp>;
let cookie: string;
let adminId: string;
const legacyProductId = 'prod-sushi-01';
const productPayload = { categoryId: 'sushi', name: 'Produto de teste', slug: 'produto-teste', description: 'Descrição',
  priceCents: 4200, priceOnRequest: false, active: true, featured: false, sortOrder: 0 };

function admin(method: 'get' | 'post' | 'patch' | 'delete', path: string) {
  return request(app)[method]('/api/admin' + path).set('Cookie', cookie).set('Origin', ORIGIN);
}
beforeAll(async () => {
  logger.level = 'silent';
  const owner = await prisma.admin.create({ data: { email, passwordHash: await hashPassword(password) } });
  adminId = owner.id;
  const session = await prisma.adminSession.create({ data: { adminId, expiresAt: new Date(Date.now() + 3600000) } });
  const token = jwt.sign({ sub: adminId, sid: session.id }, env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'dom-gastronomia-api', audience: 'dom-gastronomia-admin', expiresIn: '1h' });
  cookie = env.COOKIE_NAME + '=' + token;
}, 60000);
beforeEach(async () => {
  app = createApp();
  await prisma.rateLimitBucket.deleteMany();
  await prisma.storageDeletion.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.category.create({ data: { id: 'sushi', name: 'Sushi', slug: 'sushi' } });
  await prisma.product.create({ data: { id: legacyProductId, ...productPayload } });
});
afterAll(async () => { await prisma.$disconnect(); });

describe('Autenticação e exposição de dados', () => {
  it('não grava senha, cookie, e-mail ou query pessoal nos logs HTTP', async () => {
    const chunks: string[] = [];
    const stream = new Writable({ write(chunk, _encoding, done) { chunks.push(chunk.toString()); done(); } });
    const requestLogger = pino({ ...loggerOptions, level: 'info' }, stream);
    const loggedApp = createApp({ requestLogger });
    await request(loggedApp).post('/api/admin/auth/login?private=confidential-query').set('Origin', ORIGIN)
      .set('Cookie', 'secret-cookie=confidential-cookie').send({ email, password }).expect(200);
    const text = chunks.join('');
    expect(text).toContain('statusCode');
    for (const secret of [email, password, 'confidential-query', 'confidential-cookie', 'set-cookie', 'HttpOnly']) {
      expect(text).not.toContain(secret);
    }
  });
  it.each(['/auth/me', '/products', '/categories', '/reservations', '/audit/logs', '/images/anything'])('bloqueia %s sem sessão', async path => {
    const result = await request(app).get('/api/admin' + path);
    expect(result.status).toBe(401);
    expect(JSON.stringify(result.body)).not.toContain(email);
  });
  it('faz login real, emite cookie protegido sem e-mail no JWT e invalida no logout', async () => {
    const login = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password });
    expect(login.status).toBe(200);
    const header = login.headers['set-cookie'][0];
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Strict');
    expect(login.headers['cache-control']).toBe('no-store');
    const signedCookie = header.split(';')[0];
    expect(jwt.decode(signedCookie.split('=')[1])).not.toHaveProperty('email');
    const me = await request(app).get('/api/admin/auth/me').set('Cookie', signedCookie);
    expect(me.body).toEqual({ email });
    await request(app).post('/api/admin/auth/logout').set('Origin', ORIGIN).set('Cookie', signedCookie).expect(200);
    await request(app).get('/api/admin/auth/me').set('Cookie', signedCookie).expect(401);
  });
  it('rejeita cookie forjado', async () => {
    await request(app).get('/api/admin/products').set('Cookie', env.COOKIE_NAME + '=forged').expect(401);
  });
  it('não revela se o e-mail existe', async () => {
    const a = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password: 'Errada12345678!' });
    const b = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'missing@example.test', password });
    expect(a.status).toBe(401); expect(b.status).toBe(401); expect(a.body).toEqual(b.body);
  });
  it('bloqueia CSRF mesmo com sessão válida e origem ausente', async () => {
    await request(app).patch('/api/admin/products/' + legacyProductId).set('Cookie', cookie).send({ name: 'Ataque' }).expect(403);
    await request(app).patch('/api/admin/products/' + legacyProductId).set('Cookie', cookie).set('Origin', 'https://evil.example').send({ name: 'Ataque' }).expect(403);
    expect((await prisma.product.findUniqueOrThrow({ where: { id: legacyProductId } })).name).toBe(productPayload.name);
  });
  it('limita login simultâneo mesmo variando X-Forwarded-For', async () => {
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) =>
      request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).set('X-Forwarded-For', '203.0.113.' + i).send({})));
    expect(results.filter(result => result.status === 400)).toHaveLength(8);
    expect(results.filter(result => result.status === 429)).toHaveLength(4);
    expect(results.find(result => result.status === 429)?.headers['retry-after']).toBeDefined();
    const keys = await prisma.rateLimitBucket.findMany();
    expect(keys).toHaveLength(1); expect(keys[0]?.key).not.toContain('127.0.0.1');
  });
  it('falha fechada se não puder registrar limite', async () => {
    const spy = vi.spyOn(prisma, '$queryRaw').mockRejectedValueOnce(new Error('secret-database-connection'));
    const result = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password });
    expect(result.status).toBe(503); expect(JSON.stringify(result.body)).not.toContain('secret');
    spy.mockRestore();
  });
  it('não transforma indisponibilidade do banco em logout', async () => {
    const spy = vi.spyOn(prisma.adminSession, 'findUnique').mockRejectedValueOnce(new Error('database secret'));
    const result = await admin('get', '/auth/me');
    expect(result.status).toBe(503); expect(result.headers['set-cookie']).toBeUndefined();
    expect(result.text).not.toContain('database secret'); spy.mockRestore();
  });
});

describe('Contratos de produtos e categorias', () => {
  it('seed executado duas vezes preserva preços, nomes e estado do cliente', async () => {
    await seedMenu(prisma);
    const count = await prisma.product.count();
    const seeded = await prisma.product.findFirstOrThrow({ where: { id: { not: legacyProductId } } });
    await prisma.product.update({ where: { id: seeded.id }, data: { name: 'Nome do cliente', active: false, priceCents: 9900 } });
    await seedMenu(prisma);
    expect(await prisma.product.count()).toBe(count);
    expect(await prisma.product.findUniqueOrThrow({ where: { id: seeded.id } })).toMatchObject({ name: 'Nome do cliente', active: false, priceCents: 9900 });
  });
  it('edita produto legado e valida cada operação pelo schema correto', async () => {
    await admin('get', '/products/' + legacyProductId).expect(200);
    await admin('patch', '/products/' + legacyProductId).send({ name: 'Editado' }).expect(200);
    await admin('patch', '/products/' + legacyProductId + '/active').send({ active: false }).expect(200);
    await admin('patch', '/products/' + legacyProductId + '/featured').send({ featured: true }).expect(200);
    await admin('patch', '/products/' + legacyProductId + '/price').send({ priceCents: 5000, priceOnRequest: false }).expect(200);
    await admin('patch', '/products/' + legacyProductId + '/category').send({ categoryId: 'sushi' }).expect(200);
    const product = await prisma.product.findUniqueOrThrow({ where: { id: legacyProductId } });
    expect(product.name).toBe('Editado'); expect(product.active).toBe(false); expect(product.featured).toBe(true); expect(product.priceCents).toBe(5000);
    expect(await prisma.auditLog.count({ where: { entityId: legacyProductId } })).toBeGreaterThanOrEqual(5);
  });
  it('aplica filtros booleanos de ativos/inativos/destaques', async () => {
    await prisma.product.create({ data: { ...productPayload, slug: 'inactive', active: false, featured: true } });
    const active = await admin('get', '/products?active=true');
    const inactive = await admin('get', '/products?active=false&featured=true');
    expect(active.body.total).toBe(1); expect(inactive.body.items[0].slug).toBe('inactive');
  });
  it('rejeita preço inconsistente, overflow, campos extras e arrays duplicados', async () => {
    await admin('patch', '/products/' + legacyProductId).send({ priceCents: null }).expect(400);
    await admin('patch', '/products/' + legacyProductId + '/price').send({ priceCents: 3e12, priceOnRequest: false }).expect(400);
    await admin('patch', '/products/' + legacyProductId + '/active').send({ active: true, adminId }).expect(400);
    await admin('post', '/products/reorder').send([{ id: legacyProductId, sortOrder: 1 }, { id: legacyProductId, sortOrder: 2 }]).expect(400);
  });
  it('não aplica reordenação parcial quando um ID não existe', async () => {
    await admin('post', '/products/reorder').send([{ id: legacyProductId, sortOrder: 9 }, { id: 'missing', sortOrder: 1 }]).expect(404);
    expect((await prisma.product.findUniqueOrThrow({ where: { id: legacyProductId } })).sortOrder).toBe(0);
  });
  it('permite limpar valores opcionais e recusa excluir categoria ocupada', async () => {
    await admin('patch', '/categories/sushi').send({ description: 'Algo' }).expect(200);
    await admin('patch', '/categories/sushi').send({ description: null }).expect(200);
    expect((await prisma.category.findUniqueOrThrow({ where: { id: 'sushi' } })).description).toBeNull();
    await admin('delete', '/categories/sushi').expect(409);
  });
  it('recusa campos de associação de imagem enviados diretamente como JSON', async () => {
    await admin('post', '/products/' + legacyProductId + '/images').send({ storageKey: 'someone-else', url: 'https://evil.example' }).expect(400);
  });
  it('faz criação e exclusão pelo contrato HTTP', async () => {
    const category = await admin('post', '/categories').send({ name: 'Nova', slug: 'nova' }).expect(201);
    const product = await admin('post', '/products').send({ ...productPayload, slug: 'novo', categoryId: category.body.id }).expect(201);
    await admin('delete', '/products/' + product.body.id).expect(200);
    await admin('delete', '/categories/' + category.body.id).expect(200);
  });
});

describe('API pública e entradas malformadas', () => {
  it('limita excesso de requisições antes de acessar o banco', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 125; i++) statuses.push((await request(app).get('/api/not-a-route')).status);
    expect(statuses.filter(status => status === 404)).toHaveLength(120);
    expect(statuses.filter(status => status === 429)).toHaveLength(5);
  });
  it('mostra somente produtos/categorias ativos e DTO público', async () => {
    await prisma.productImage.create({ data: { productId: legacyProductId, storageKey: 'internal-key', url: 'https://res.cloudinary.com/demo/image/upload/test.webp' } });
    const menu = await request(app).get('/api/menu/products?page=1&pageSize=50').expect(200);
    expect(menu.body.total).toBe(1);
    expect(menu.text).not.toMatch(/storageKey|passwordHash|adminId|internal-key|owner@example/);
    await prisma.category.update({ where: { id: 'sushi' }, data: { active: false } });
    await request(app).get('/api/menu/products/ produto-teste'.replace(' ', '')).expect(404);
    expect((await request(app).get('/api/menu/products')).body.total).toBe(0);
  });
  it('trata tentativas de injeção como entrada inválida ou texto literal', async () => {
    await request(app).get('/api/menu/products?sortBy=passwordHash').expect(400);
    await request(app).get('/api/menu/products?category[$ne]=hidden').expect(400);
    await request(app).get('/api/menu/products?pageSize=100').expect(400);
    await request(app).get('/api/menu/products?search=' + encodeURIComponent("'; DROP TABLE admins; --")).expect(200);
    expect(await prisma.admin.count()).toBeGreaterThan(0);
  });
  it('retorna erros seguros para JSON inválido e payload grande', async () => {
    const malformed = await request(app).post('/api/reservations').set('Content-Type', 'application/json').send('{"password":"secret-value",').expect(400);
    expect(malformed.text).not.toContain('secret-value'); expect(malformed.text).not.toContain('stack');
    await request(app).post('/api/reservations').send({ notes: 'x'.repeat(40000) }).expect(413);
  });
  it('cria solicitação, não expõe dados pessoais na resposta e registra alteração no admin', async () => {
    let date = new Date(Date.now() + 7 * 86400000);
    while (date.getUTCDay() === 1) date = new Date(date.getTime() + 86400000);
    const result = await request(app).post('/api/reservations').send({ name: 'Cliente Teste', phone: '22999999999',
      date: date.toISOString().slice(0, 10), time: '20:00', guests: 2, experience: 'salao', notes: 'Observação privada' }).expect(201);
    expect(Object.keys(result.body).sort()).toEqual(['id', 'message', 'status']);
    await admin('patch', '/reservations/' + result.body.id).send({ status: 'CONFIRMADA' }).expect(200);
    expect(await prisma.auditLog.count({ where: { entityId: result.body.id, action: 'UPDATE_STATUS' } })).toBe(1);
  });
  it('envia headers de segurança e não exibe framework', async () => {
    const result = await request(app).get('/health/live').expect(200);
    expect(result.headers['x-powered-by']).toBeUndefined();
    expect(result.headers['x-content-type-options']).toBe('nosniff');
    expect(result.headers['content-security-policy']).toContain("frame-ancestors 'none'");
  });
});

describe('Upload e exclusão persistente', () => {
  it('recusa campos repetidos, legenda grande e segunda imagem no mesmo formulário', async () => {
    const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'white' } }).png().toBuffer();
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', png, 'a.png').field('altText', 'a').field('altText', 'b').expect(400);
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', png, 'a.png').field('altText', 'x'.repeat(201)).expect(400);
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', png, 'a.png').attach('file', png, 'b.png').expect(400);
  });
  it('limita a dez imagens por produto', async () => {
    await prisma.productImage.createMany({ data: Array.from({ length: 10 }, (_, i) => ({
      productId: legacyProductId, storageKey: 'image-' + i, url: 'https://example.test/' + i,
    })) });
    const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'white' } }).png().toBuffer();
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', png, 'a.png').expect(409);
  });
  it('recusa SVG, imagem truncada e arquivo acima de 5MB', async () => {
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', Buffer.from('<svg onload="alert(1)"/>'), 'bad.svg').expect(400);
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', Buffer.from([137,80,78,71,13,10,26,10]), 'bad.png').expect(400);
    await admin('post', '/products/' + legacyProductId + '/images').attach('file', Buffer.alloc(5 * 1024 * 1024 + 1), 'big.png').expect(400);
  });
  it('faz upload PNG válido, armazena WebP e recupera exclusão após falha do provedor', async () => {
    const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#abcdef' } }).png().toBuffer();
    const upload = await admin('post', '/products/' + legacyProductId + '/images').attach('file', png, 'image.png').field('altText', 'Imagem de teste');
    expect(upload.status, JSON.stringify(upload.body)).toBe(201);
    expect(upload.body.storageKey).toMatch(/^products\/[a-f0-9-]+$/);
    expect(upload.body.url).toMatch(/\.webp$/);
    await admin('delete', '/images/' + upload.body.id).expect(200);
    expect(await prisma.storageDeletion.count()).toBe(1);
    const fail = vi.spyOn(getStorageProvider(), 'delete').mockRejectedValueOnce(new Error('provider secret'));
    await processStorageDeletions();
    expect((await prisma.storageDeletion.findFirstOrThrow()).attempts).toBe(1);
    fail.mockRestore();
    await prisma.storageDeletion.updateMany({ data: { nextAttemptAt: new Date(0) } });
    await processStorageDeletions();
    expect(await prisma.storageDeletion.count()).toBe(0);
  });
  it('preserva o ID antigo literal incluindo .jpg na exclusão', async () => {
    const image = await prisma.productImage.create({ data: { productId: legacyProductId, storageKey: 'products/old.jpg', url: 'https://example.test/old.jpg.webp' } });
    await admin('delete', '/images/' + image.id).expect(200);
    const spy = vi.spyOn(getStorageProvider(), 'delete');
    await processStorageDeletions();
    expect(spy).toHaveBeenCalledWith('products/old.jpg'); spy.mockRestore();
  });
});

describe('Troca de senha', () => {
  it('revoga todas as sessões e impede reutilização da senha anterior', async () => {
    const login = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password }).expect(200);
    const anotherCookie = login.headers['set-cookie'][0].split(';')[0];
    const changed = await admin('post', '/auth/change-password').send({ currentPassword: password, newPassword: 'SenhaNovaApenasTeste123!' }).expect(200);
    expect(changed.text).not.toContain('passwordHash');
    await request(app).get('/api/admin/auth/me').set('Cookie', anotherCookie).expect(401);
    await admin('get', '/auth/me').expect(401);
    await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password }).expect(401);
    await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password: 'SenhaNovaApenasTeste123!' }).expect(200);
  });
});

describe('Retenção de dados', () => {
  it('simula sem excluir e aplica somente registros fora do prazo', async () => {
    const old = await prisma.reservation.create({ data: { name: 'Cliente antigo', phone: '22999999999', date: '2000-01-01', time: '20:00', guests: 2 } });
    const future = await prisma.reservation.create({ data: { name: 'Cliente futuro', phone: '22999999999', date: '2100-01-01', time: '20:00', guests: 2 } });
    const run = async (...args: string[]) => {
      // PGlite multiplexa uma conexão PostgreSQL; não compartilha prepared statements
      // entre processos como um servidor PostgreSQL completo.
      await prisma.$disconnect();
      try {
        return await promisify(execFile)(process.execPath, ['--import', 'tsx', 'scripts/retention.ts', ...args],
          { env: { ...process.env, DATABASE_URL: env.DATABASE_URL }, timeout: 15000 });
      } finally { await prisma.$connect(); }
    };
    const preview = await run();
    expect(preview.stdout).toContain('dry-run');
    expect(await prisma.reservation.findUnique({ where: { id: old.id } })).not.toBeNull();
    await run('--apply');
    expect(await prisma.reservation.findUnique({ where: { id: old.id } })).toBeNull();
    expect(await prisma.reservation.findUnique({ where: { id: future.id } })).not.toBeNull();
  });
});
