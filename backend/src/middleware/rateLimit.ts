import type { NextFunction, Request, Response } from 'express';
import { createHmac } from 'node:crypto';
import ipaddr from 'ipaddr.js';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

export function clientKey(ip: string): string {
  let normalized = ip;
  try {
    const address = ipaddr.process(ip);
    normalized = address.kind() === 'ipv6'
      ? address.toByteArray().slice(0, 8).join(':')
      : address.toString();
  } catch { normalized = 'unknown'; }
  return createHmac('sha256', env.JWT_SECRET).update(normalized).digest('hex');
}

// Contador atômico compartilhado entre instâncias; IPs IPv6 agrupados por /64.
// Janela fixa: pode admitir 2x a cota na fronteira de duas janelas.
export function rateLimit(options: { keyPrefix: string; windowMs: number; max: number }) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { keyPrefix, windowMs, max } = options;
    const now = Date.now();
    const expiresAt = new Date((Math.floor(now / windowMs) + 1) * windowMs);
    const key = keyPrefix + ':' + Math.floor(now / windowMs) + ':' + clientKey(req.ip ?? '');
    try {
      const rows = await prisma.$queryRaw<Array<{ count: number }>>`
        INSERT INTO "rate_limit_buckets" ("key", "count", "expiresAt")
        VALUES (${key}, 1, ${expiresAt})
        ON CONFLICT ("key") DO UPDATE
          SET "count" = LEAST("rate_limit_buckets"."count" + 1, ${max + 1})
        RETURNING "count"`;
      if (!rows[0]) throw new Error('Missing rate limit result');
      if (rows[0].count > max) {
        res.setHeader('Retry-After', Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000)));
        res.status(429).json({ error: 'Muitas tentativas. Tente novamente em instantes.' });
        return;
      }
      next();
    } catch {
      logger.error({ limiter: keyPrefix }, 'Proteção de tentativas indisponível');
      res.status(503).json({ error: 'Serviço temporariamente indisponível. Tente novamente.' });
    }
  };
}

// Limite barato antes de JSON, sessão e banco. Memória limitada a 5.000 chaves
// por processo. A hospedagem deve filtrar ataques volumétricos antes da aplicação.
export function requestBudget(max = 120, windowMs = 60_000) {
  const buckets = new Map<string, { count: number; expires: number }>();
  let nextSweep = 0;
  let active = 0;
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    if (now >= nextSweep) {
      for (const [key, bucket] of buckets) if (bucket.expires <= now) buckets.delete(key);
      nextSweep = now + windowMs;
    }
    const key = clientKey(req.ip ?? '');
    let bucket = buckets.get(key);
    if (!bucket || bucket.expires <= now) {
      if (buckets.size >= 5000 || active >= 100) {
        res.setHeader('Retry-After', '60');
        res.status(503).json({ error: 'Servidor ocupado. Tente novamente em instantes.' });
        return;
      }
      bucket = { count: 0, expires: now + windowMs };
      buckets.set(key, bucket);
    }
    if (++bucket.count > max || active >= 100) {
      res.setHeader('Retry-After', Math.max(1, Math.ceil((bucket.expires - now) / 1000)));
      res.status(429).json({ error: 'Muitas requisições. Tente novamente em instantes.' });
      return;
    }
    active++;
    res.once('close', () => { active--; });
    next();
  };
}

export async function cleanupOldRateLimitAttempts(olderThanMs: number): Promise<void> {
  await prisma.$transaction([
    prisma.rateLimitBucket.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
    prisma.rateLimitAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - olderThanMs) } } }),
  ]);
}
