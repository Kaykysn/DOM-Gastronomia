import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { pinoHttp } from 'pino-http';
import type { Logger } from 'pino';
import { corsMiddleware } from './middleware/cors.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { logger } from './lib/logger.js';
import { handleMulterError } from './middleware/upload.js';
import publicReservationsRouter from './routes/reservations.public.js';
import adminRouter from './routes/admin.js';
import publicMenuRouter from './routes/menu.public.js';
import { env } from './config/env.js';
import { requestBudget } from './middleware/rateLimit.js';

export function createApp(options: { requestLogger?: Logger } = {}) {
  const app = express();

  // Necessário se a hospedagem ficar atrás de proxy/load balancer (ex:
  // Nginx, Render, Railway) — sem isso, req.ip pega o IP do proxy, não do
  // cliente real, e o rate limiting fica inútil. Ajustar ao ambiente real.
  app.set('trust proxy', env.TRUST_PROXY_HOPS);
  app.disable('x-powered-by');
  app.set('query parser', 'simple');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // Esta API só serve JSON — não há recursos de página para
          // relaxar aqui. Ajustar apenas se este processo também servir
          // algum HTML/admin estático no futuro.
          scriptSrc: ["'none'"],
          styleSrc: ["'none'"],
          imgSrc: ["'none'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'same-site' },
    }),
  );

  app.use(corsMiddleware);
  app.use('/api', requestBudget());
  app.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use(cookieParser());
  app.use(
    pinoHttp({
      logger: options.requestLogger ?? logger,
      wrapSerializers: false,
      serializers: {
        req: (req: express.Request) => ({ method: req.method }),
        res: (res: express.Response) => ({ statusCode: res.statusCode }),
        err: () => ({ type: 'RequestError' }),
      },
    }),
  );
  app.use(express.json({ limit: '32kb', inflate: false, strict: true }));

  // Health checks
  app.get('/health/live', (_req, res) => {
    // Liveness: processo está ativo
    res.status(200).json({ status: 'alive' });
  });

  app.get('/health/ready', requestBudget(60), async (_req, res) => {
    // Readiness: verifica conexão com PostgreSQL
    try {
      const { prisma } = await import('./lib/prisma.js');
      await prisma.$queryRaw`SELECT 1`;
      res.status(200).json({ status: 'ready' });
    } catch {
      res.status(503).json({ status: 'not ready', reason: 'database unavailable' });
    }
  });

  // Rotas públicas
  app.use('/api/reservations', publicReservationsRouter);
  app.use('/api/menu', publicMenuRouter);

  // Rotas administrativas
  app.use('/api/admin', adminRouter);

  // Tratamento de erro do multer (deve vir após as rotas que usam upload)
  app.use(handleMulterError);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
