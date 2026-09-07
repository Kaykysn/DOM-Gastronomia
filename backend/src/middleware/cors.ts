import cors from 'cors';
import { corsAllowedOrigins } from '../config/env.js';
import { AppError } from './errorHandler.js';

/**
 * Allowlist exata — nunca reflete a origem recebida sem checar, nunca usa
 * "*" (e muito menos combinado com credentials: true).
 */
export const corsMiddleware = cors({
  origin(origin, callback) {
    // Requisições sem header Origin (ex: chamadas server-to-server, curl)
    // não se aplicam à política de navegador — deixamos passar aqui e a
    // autenticação/autorização de cada rota continua sendo a barreira real.
    if (!origin) {
      callback(null, true);
      return;
    }

    if (corsAllowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new AppError(403, 'Origem não autorizada.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
});
