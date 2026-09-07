import type { NextFunction, Request, Response } from 'express';
import { corsAllowedOrigins } from '../config/env.js';

/**
 * Decisão de arquitetura (documentada, não escondida):
 *
 * A sessão do admin usa cookie httpOnly + SameSite=Strict, o que já impede
 * o navegador de enviar o cookie em requisições cross-site na grande
 * maioria dos casos modernos. Como camada adicional (SameSite não é uma
 * proteção CSRF completa por si só), toda rota que ALTERA estado no painel
 * admin também exige que o header Origin bata com a allowlist de CORS.
 *
 * Isso NÃO substitui a autenticação/autorização de cada rota — é uma
 * camada extra. Se o projeto crescer para múltiplos clientes/integrações
 * de terceiros no futuro, reavaliar para um token CSRF dedicado.
 */
export function requireTrustedOrigin(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;

  if (!origin || !corsAllowedOrigins.includes(origin)) {
    res.status(403).json({ error: 'Origem não confiável para esta operação.' });
    return;
  }

  next();
}
