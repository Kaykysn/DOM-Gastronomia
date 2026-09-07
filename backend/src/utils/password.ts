import bcrypt from 'bcryptjs';

// Custo 12 é um ponto de equilíbrio seguro para 2026 em hardware comum de servidor.
// Nunca reduza para "fazer o login parecer mais rápido".
const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
