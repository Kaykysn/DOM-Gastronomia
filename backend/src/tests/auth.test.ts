import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock the Prisma module
vi.mock('../lib/prisma.js', () => {
  const mockAdmin = {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  };
  
  return {
    prisma: {
      admin: mockAdmin,
      reservation: { 
        create: vi.fn(), 
        findMany: vi.fn(), 
        findUnique: vi.fn(), 
        update: vi.fn(), 
        count: vi.fn() 
      },
      rateLimitAttempt: { count: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
      category: { 
        findMany: vi.fn(), 
        findUnique: vi.fn(), 
        create: vi.fn(), 
        update: vi.fn(), 
        delete: vi.fn(), 
        upsert: vi.fn() 
      },
      product: { 
        findMany: vi.fn(), 
        findUnique: vi.fn(), 
        create: vi.fn(), 
        update: vi.fn(), 
        delete: vi.fn(), 
        upsert: vi.fn() 
      },
      productImage: { 
        create: vi.fn(), 
        findMany: vi.fn(), 
        findUnique: vi.fn(), 
        update: vi.fn(), 
        delete: vi.fn(), 
        deleteMany: vi.fn() 
      },
      auditLog: { create: vi.fn(), findMany: vi.fn() },
      $queryRaw: vi.fn(),
      $disconnect: vi.fn(),
    },
  };
});

import { parseExpiresIn } from '../middleware/auth.js';

import { hashPassword, verifyPassword } from '../utils/password.js';
import { authenticateAdmin } from '../services/authService.js';
import { prisma } from '../lib/prisma.js';

describe('Password Utilities', () => {
  it('should hash and verify password correctly', async () => {
    const password = 'MinhaSenhaSegura123!';
    const hash = await hashPassword(password);
    
    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);
    expect(hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$')).toBe(true);
    
    const isValid = await verifyPassword(password, hash);
    expect(isValid).toBe(true);
  });

  it('should reject wrong password', async () => {
    const password = 'MinhaSenhaSegura123!';
    const wrongPassword = 'OutraSenha456!';
    const hash = await hashPassword(password);
    
    const isValid = await verifyPassword(wrongPassword, hash);
    expect(isValid).toBe(false);
  });

  it('should produce different hashes for same password', async () => {
    const password = 'MinhaSenhaSegura123!';
    const hash1 = await hashPassword(password);
    const hash2 = await hashPassword(password);
    
    expect(hash1).not.toBe(hash2);
    expect(await verifyPassword(password, hash1)).toBe(true);
    expect(await verifyPassword(password, hash2)).toBe(true);
  });
});

describe('Auth Middleware - parseExpiresIn', () => {
  it('should parse seconds', () => {
    expect(parseExpiresIn('30s')).toBe(30);
    expect(parseExpiresIn('60s')).toBe(60);
  });

  it('should parse minutes', () => {
    expect(parseExpiresIn('5m')).toBe(300);
    expect(parseExpiresIn('10m')).toBe(600);
  });

  it('should parse hours', () => {
    expect(parseExpiresIn('1h')).toBe(3600);
    expect(parseExpiresIn('8h')).toBe(28800);
  });

  it('should parse days', () => {
    expect(parseExpiresIn('1d')).toBe(86400);
    expect(parseExpiresIn('7d')).toBe(604800);
  });

  it('should default to 8h for invalid format', () => {
    expect(parseExpiresIn('invalid')).toBe(8 * 3600);
    expect(parseExpiresIn('')).toBe(8 * 3600);
    expect(parseExpiresIn('1x')).toBe(8 * 3600);
  });
});

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should authenticate valid admin', async () => {
    const passwordHash = await hashPassword('SenhaValida123!');
    
    vi.spyOn(prisma.admin, 'findUnique').mockResolvedValue({
      id: 'admin-1',
      email: 'admin@test.com',
      passwordHash,
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await authenticateAdmin({
      email: 'admin@test.com',
      password: 'SenhaValida123!',
    });

    expect(result.ok).toBe(true);
    expect(result.admin).toEqual({
      id: 'admin-1',
      email: 'admin@test.com',
      role: 'ADMIN',
    });
  });

  it('should reject non-existent admin', async () => {
    vi.spyOn(prisma.admin, 'findUnique').mockResolvedValue(null);

    const result = await authenticateAdmin({
      email: 'inexistente@test.com',
      password: 'SenhaValida123!',
    });

    expect(result.ok).toBe(false);
    expect(result.admin).toBeUndefined();
  });

  it('should reject wrong password', async () => {
    vi.spyOn(prisma.admin, 'findUnique').mockResolvedValue({
      id: 'admin-1',
      email: 'admin@test.com',
      passwordHash: await hashPassword('SenhaValida123!'),
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await authenticateAdmin({
      email: 'admin@test.com',
      password: 'SenhaErrada123!',
    });

    expect(result.ok).toBe(false);
    expect(result.admin).toBeUndefined();
  });

  it('should use generic error message (no account enumeration)', async () => {
    // Both non-existent admin and wrong password should return same result
    vi.spyOn(prisma.admin, 'findUnique').mockResolvedValue(null);
    
    const result1 = await authenticateAdmin({
      email: 'naoexiste@test.com',
      password: 'qualquer',
    });

    vi.spyOn(prisma.admin, 'findUnique').mockResolvedValue({
      id: 'admin-1',
      email: 'admin@test.com',
      passwordHash: await hashPassword('SenhaValida123!'),
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result2 = await authenticateAdmin({
      email: 'admin@test.com',
      password: 'SenhaErrada123!',
    });

    expect(result1.ok).toBe(false);
    expect(result2.ok).toBe(false);
    // Both should have identical behavior - no way to distinguish
  });
});