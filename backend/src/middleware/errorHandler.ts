import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { logger } from '../lib/logger.js';
import { Prisma } from '@prisma/client';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Rota não encontrada.' });
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (res.headersSent) { _next(err); return; }
  const correlationId = randomUUID();

  if (err instanceof AppError) {
    logger.warn({ correlationId, statusCode: err.statusCode }, 'Erro de aplicação');
    res.status(err.statusCode).json({ error: err.message, correlationId });
    return;
  }

  const parserType = typeof err === 'object' && err !== null && 'type' in err ? err.type : undefined;
  if (parserType === 'entity.parse.failed' || parserType === 'entity.too.large' || parserType === 'encoding.unsupported') {
    const status = parserType === 'entity.too.large' ? 413 : parserType === 'encoding.unsupported' ? 415 : 400;
    res.status(status).json({ error: status === 413 ? 'Requisição muito grande.' : 'Corpo da requisição inválido.', correlationId });
    return;
  }
  if (err instanceof Prisma.PrismaClientInitializationError ||
      (err instanceof Prisma.PrismaClientKnownRequestError && ['P1001', 'P1002', 'P1008', 'P1017', 'P2024'].includes(err.code))) {
    logger.error({ correlationId }, 'Banco indisponível');
    res.status(503).json({ error: 'Serviço temporariamente indisponível. Tente novamente.', correlationId });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError && ['P2002', 'P2003', 'P2025'].includes(err.code)) {
    const status = err.code === 'P2025' ? 404 : 409;
    const message = err.code === 'P2002' ? 'Já existe um registro com este valor único.'
      : err.code === 'P2003' ? 'O registro está sendo usado e não pode ser excluído.'
      : err.code === 'P2025' ? 'Registro não encontrado.' : 'Conflito ao salvar os dados.';
    logger.warn({ correlationId, status, prismaCode: err.code }, 'Conflito de banco');
    res.status(status).json({ error: message, correlationId });
    return;
  }

  // Nem a resposta nem o log recebem mensagens que possam conter consultas ou credenciais.
  logger.error({ correlationId }, 'Erro não tratado');

  res.status(500).json({
    error: 'Erro interno. Se o problema persistir, informe o código de referência.',
    correlationId,
  });
}
