import type { Request, Response } from 'express';
import { authenticateAdmin } from '../services/authService.js';
import { issueSessionCookie, clearSessionCookie } from '../middleware/auth.js';
import type { LoginInput } from '../validation/schemas.js';
import { prisma } from '../lib/prisma.js';

export async function login(req: Request, res: Response): Promise<void> {
  const input = req.body as LoginInput;

  const result = await authenticateAdmin(input);

  if (!result.ok || !result.admin || !result.credentialHash) {
    // Mensagem genérica — não revela se o e-mail existe ou não.
    res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    return;
  }

  await issueSessionCookie(res, {
    sub: result.admin.id,
    email: result.admin.email,
    role: result.admin.role,
  }, result.credentialHash);

  res.status(200).json({ email: result.admin.email });
}

export async function logout(req: Request, res: Response): Promise<void> {
  if (req.admin?.sid) {
    await prisma.adminSession.updateMany({ where: { id: req.admin.sid }, data: { revokedAt: new Date() } });
  }
  clearSessionCookie(res);
  res.status(200).json({ ok: true });
}

export async function me(req: Request, res: Response): Promise<void> {
  // Rota protegida por requireAuth — se chegou aqui, req.admin já existe.
  res.status(200).json({ email: req.admin?.email });
}
