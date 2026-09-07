import { prisma } from '../lib/prisma.js';
import { verifyPassword } from '../utils/password.js';
import type { LoginInput } from '../validation/schemas.js';
import bcrypt from 'bcryptjs';
const dummyHash = bcrypt.hashSync('dummy-only-never-an-account', 12);

export interface AuthResult {
  ok: boolean;
  admin?: { id: string; email: string; role: 'ADMIN' };
  credentialHash?: string;
}

export async function authenticateAdmin(input: LoginInput): Promise<AuthResult> {
  const admin = await prisma.admin.findUnique({ where: { email: input.email } });

  // Mensagem idêntica em ambos os casos (e-mail inexistente vs senha errada)
  // para não permitir enumeração de contas.
  const valid = await verifyPassword(input.password, admin?.passwordHash ?? dummyHash);
  if (!admin || !valid) {
    return { ok: false };
  }

  return { ok: true, admin: { id: admin.id, email: admin.email, role: admin.role }, credentialHash: admin.passwordHash };
}
