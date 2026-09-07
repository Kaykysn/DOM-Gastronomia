import 'dotenv/config';
import { z } from 'zod';

/**
 * Toda variável obrigatória é validada aqui, uma única vez, na inicialização.
 * Se algo essencial faltar, a aplicação falha imediatamente com uma mensagem
 * clara — nunca "conserta" a ausência criando um valor padrão inseguro.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  DATABASE_URL: z.string().url().refine(value => /^postgres(?:ql)?:\/\//.test(value), 'Use uma URL PostgreSQL'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET deve ter pelo menos 32 caracteres — gere um valor aleatório forte'),
  JWT_EXPIRES_IN: z.string().regex(/^[1-9]\d*[smhd]$/).default('8h')
    .refine(value => {
      const units: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
      const seconds = Number(value.slice(0, -1)) * (units[value.slice(-1)] ?? 0);
      return seconds >= 60 && seconds <= 86400;
    }, 'A sessão deve durar entre 1 minuto e 24 horas'),
  CORS_ALLOWED_ORIGINS: z
    .string()
    .min(1, 'CORS_ALLOWED_ORIGINS é obrigatória — defina a allowlist exata de origens'),
  COOKIE_NAME: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).default('dom_session'),
  COOKIE_DOMAIN: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  UPLOAD_PROVIDER: z.enum(['cloudinary', 'mock']).default('cloudinary'),
  RESERVATION_RETENTION_DAYS: z.coerce.number().int().min(30).max(3650).default(90),
  AUDIT_RETENTION_DAYS: z.coerce.number().int().min(30).max(3650).default(180),
}).superRefine((value, context) => {
  const origins = value.CORS_ALLOWED_ORIGINS.split(',').map(origin => origin.trim());
  if (origins.some(origin => {
    try {
      const parsed = new URL(origin);
      return parsed.origin !== origin || !['http:', 'https:'].includes(parsed.protocol) ||
        (value.NODE_ENV === 'production' && parsed.protocol !== 'https:');
    } catch { return true; }
  })) context.addIssue({ code: z.ZodIssueCode.custom, path: ['CORS_ALLOWED_ORIGINS'], message: 'Liste origens completas, sem caminhos, curingas ou barra final; em produção use HTTPS' });
  if (value.NODE_ENV === 'production' && (value.JWT_SECRET.length < 64 || /(troque|placeholder|exemplo|test|segredo|change.?me)/i.test(value.JWT_SECRET))) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['JWT_SECRET'], message: 'Use um segredo aleatório exclusivo com pelo menos 64 caracteres' });
  }
  if (value.NODE_ENV === 'production' && (!value.CLOUDINARY_CLOUD_NAME || !value.CLOUDINARY_API_KEY || !value.CLOUDINARY_API_SECRET)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['CLOUDINARY_CLOUD_NAME'], message: 'Credenciais do Cloudinary são obrigatórias em produção' });
  }
  if (value.NODE_ENV !== 'test' && value.UPLOAD_PROVIDER === 'mock') {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['UPLOAD_PROVIDER'], message: 'Mock de upload é exclusivo da suíte de testes; para imagens reais use Cloudinary' });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Nunca logar process.env inteiro aqui — só os erros de validação do schema.
  console.error('Configuração inválida ou incompleta. Corrija as variáveis abaixo:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === 'production';

export const corsAllowedOrigins = env.CORS_ALLOWED_ORIGINS.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (isProduction && corsAllowedOrigins.length === 0) {
  console.error('Produção sem nenhuma origem CORS configurada — abortando inicialização.');
  process.exit(1);
}
