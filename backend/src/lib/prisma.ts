import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

// Singleton do Prisma — evita esgotar conexões em dev com hot-reload,
// e nunca expõe a connection string fora deste módulo.
const connection = new URL(env.DATABASE_URL);
for (const [key, value] of Object.entries({ connection_limit: '5', pool_timeout: '5', connect_timeout: '5', socket_timeout: '15' })) {
  if (!connection.searchParams.has(key)) connection.searchParams.set(key, value);
}
// Prisma pode incluir argumentos da consulta em erros: nunca registrar a mensagem crua.
export const prisma = new PrismaClient({
  datasources: { db: { url: connection.toString() } },
  log: [],
});
