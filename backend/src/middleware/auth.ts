import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, isProduction } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from './errorHandler.js';

const JWT_ALGORITHM = 'HS256' as const;
const JWT_ISSUER = 'dom-gastronomia-api';
const JWT_AUDIENCE = 'dom-gastronomia-admin';

export interface SessionPayload {
  sub: string;
  email: string;
  role: 'ADMIN';
  sid: string;
}

declare global {
  namespace Express {
    interface Request { admin?: SessionPayload; }
  }
}

export function parseExpiresIn(expiresIn: string): number {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match?.[1] || !match[2]) return 8 * 60 * 60;
  const value = Number(match[1]);
  return value * ({ s: 1, m: 60, h: 3600, d: 86400 }[match[2]] ?? 3600);
}

function cookieOptions(includeMaxAge = false) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict' as const,
    path: '/',
    ...(includeMaxAge ? { maxAge: parseExpiresIn(env.JWT_EXPIRES_IN) * 1000 } : {}),
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export async function issueSessionCookie(
  res: Response,
  payload: Omit<SessionPayload, 'sid'>,
  credentialHash: string,
): Promise<void> {
  const expiresIn = parseExpiresIn(env.JWT_EXPIRES_IN);
  const session = await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "admins" WHERE "id" = ${payload.sub} FOR UPDATE`;
    const current = await tx.admin.findUnique({ where: { id: payload.sub }, select: { passwordHash: true } });
    if (!current || current.passwordHash !== credentialHash) throw new AppError(401, 'Credenciais alteradas. Faça login novamente.');
    return tx.adminSession.create({ data: { adminId: payload.sub, expiresAt: new Date(Date.now() + expiresIn * 1000) } });
  });
  const token = jwt.sign(
    { sub: payload.sub, sid: session.id },
    env.JWT_SECRET,
    { algorithm: JWT_ALGORITHM, issuer: JWT_ISSUER, audience: JWT_AUDIENCE, expiresIn },
  );
  res.cookie(env.COOKIE_NAME, token, cookieOptions(true));
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.COOKIE_NAME, cookieOptions());
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (typeof token !== 'string' || token.length > 2048) { res.status(401).json({ error: 'Não autenticado.' }); return; }
  let claims: { sub: string; sid: string };
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: [JWT_ALGORITHM], issuer: JWT_ISSUER, audience: JWT_AUDIENCE,
    });
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string' || typeof decoded.sid !== 'string') {
      throw new Error('payload inválido');
    }
    claims = { sub: decoded.sub, sid: decoded.sid };
  } catch {
    clearSessionCookie(res);
    res.status(401).json({ error: 'Sessão inválida ou expirada.' });
    return;
  }
  try {
    const session = await prisma.adminSession.findUnique({
      where: { id: claims.sid },
      include: { admin: { select: { id: true, email: true, role: true } } },
    });
    if (!session || session.adminId !== claims.sub || session.revokedAt || session.expiresAt <= new Date()) {
      clearSessionCookie(res);
      res.status(401).json({ error: 'Sessão inválida ou expirada.' });
      return;
    }
    req.admin = { sub: session.admin.id, email: session.admin.email, role: session.admin.role, sid: session.id };
    next();
  } catch {
    res.status(503).json({ error: 'Serviço temporariamente indisponível. Tente novamente.' });
  }
}

export function requireRole(role: SessionPayload['role']) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin || req.admin.role !== role) {
      res.status(403).json({ error: 'Sem permissão para este recurso.' }); return;
    }
    next();
  };
}
