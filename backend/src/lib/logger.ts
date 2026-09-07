import pino from 'pino';
import { isProduction } from '../config/env.js';

/**
 * Logger central. Redact garante que, mesmo que alguém injete acidentalmente
 * um objeto de request/headers no log, esses campos nunca aparecem em texto.
 */
export const loggerOptions: pino.LoggerOptions = {
  level: isProduction ? 'info' : 'debug',
  serializers: {
    err: () => ({ type: 'InternalError' }),
    error: () => ({ type: 'InternalError' }),
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'req.body',
      'req.query',
      'req.remoteAddress',
      'password',
      'passwordHash',
      'token',
      'jwt',
      '*.password',
      '*.passwordHash',
      '*.token',
      'DATABASE_URL',
      'JWT_SECRET',
      'CLOUDINARY_API_SECRET',
    ],
    censor: '[REDACTED]',
  },
};
export const logger = pino(loggerOptions);
