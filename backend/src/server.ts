import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { prisma } from './lib/prisma.js';
import { cleanupOldRateLimitAttempts } from './middleware/rateLimit.js';
import { processStorageDeletions } from './services/storageCleanup.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`DOM Gastronomia API rodando na porta ${env.PORT} (${env.NODE_ENV})`);
});
server.headersTimeout = 15_000;
server.requestTimeout = 60_000;
server.keepAliveTimeout = 5_000;
server.maxRequestsPerSocket = 100;
server.maxConnections = 200;
const storageInterval = setInterval(() => {
  void processStorageDeletions().catch(() => logger.error('Falha ao processar exclusões de imagens'));
}, 60_000);
storageInterval.unref();

// Limpeza periódica da tabela de rate limiting — evita crescimento indefinido.
const cleanupInterval = setInterval(
  () => {
    void Promise.all([
      cleanupOldRateLimitAttempts(60 * 60 * 1000),
      prisma.adminSession.deleteMany({ where: { OR: [{ expiresAt: { lt: new Date() } }, { revokedAt: { not: null } }] } }),
    ]).catch(() => logger.error('Falha na limpeza periódica de sessões e tentativas'));
  },
  30 * 60 * 1000,
);
cleanupInterval.unref();

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`Recebido ${signal}, encerrando graciosamente...`);
  clearInterval(cleanupInterval);
  clearInterval(storageInterval);
  const forceClose = setTimeout(() => server.closeAllConnections(), 10_000);
  forceClose.unref();
  try {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    await prisma.$disconnect();
    clearTimeout(forceClose);
    process.exitCode = 0;
  } catch (error) {
    logger.error({ error }, 'Falha durante o encerramento');
    await prisma.$disconnect().catch(() => undefined);
    process.exitCode = 1;
  }
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
