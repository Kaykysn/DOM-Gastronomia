import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { TestProject } from 'vitest/node';

export default async function setup(project: TestProject) {
  // Banco descartável real em WASM. Nunca lê DATABASE_URL nem credenciais do usuário.
  const db = await PGlite.create();
  const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 0, maxConnections: 3 });
  await server.start();
  // PGlite compartilha uma sessão SQL: clientes Prisma de processos diferentes
  // precisam liberar prepared statements entre transações para não colidir (s0).
  // Configuração exclusiva deste banco descartável, sem alterar a URL de produção.
  const databaseUrl = 'postgresql://postgres:postgres@' + server.getServerConn() + '/postgres?connection_limit=1&sslmode=disable&pgbouncer=true';
  try {
    const migrate = () => promisify(execFile)(process.execPath, [resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: databaseUrl }, timeout: 45000,
    });
    await migrate();
    // Segunda aplicação comprova que migrations já aplicadas não são executadas de novo.
    await migrate();
  } catch (error) {
    await server.stop(); await db.close(); throw error;
  }
  project.provide('testDatabaseUrl', databaseUrl);
  return async () => { await server.stop(); await db.close(); };
}
