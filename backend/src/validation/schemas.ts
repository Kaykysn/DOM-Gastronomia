import { z } from 'zod';
import {
  EXPERIENCE_OPTIONS,
  ALLOWED_TIMES,
  isDateTodayOrFuture,
  isWeekdayClosed,
  type ExperienceValue,
} from '../utils/reservationRules.js';

/**
 * Toda entrada externa (body, query, params) passa por aqui antes de tocar
 * o banco ou qualquer regra de negócio. O frontend também valida — mas isso
 * é só UX; a validação que importa é esta.
 */

// Valores canônicos das experiências (devem bater com o frontend)
const EXPERIENCE_VALUES = EXPERIENCE_OPTIONS.map(opt => opt.value) as [ExperienceValue, ...ExperienceValue[]];
// IDs legados do seed (ex.: sushi, prod-sushi-01) continuam válidos.
export const resourceIdSchema = z.string().min(1).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/, 'ID inválido');
const orderSchema = z.number().int().min(0).max(2_147_483_647);
const passwordSchema = z.string().min(8, 'Senha inválida').max(200)
  .refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Senha deve ter no máximo 72 bytes (acentos usam mais de um byte)');

export const createReservationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nome muito curto')
    .max(120, 'Nome muito longo')
    .regex(/^[^<>]*$/, 'Nome contém caracteres não permitidos'),
  phone: z
    .string()
    .trim()
    .max(30, 'Telefone muito longo')
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v.length >= 10 && v.length <= 13, 'Telefone inválido'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato AAAA-MM-DD')
    .refine((v) => {
      // Validação básica de data calendário válida (não 30/02, etc.)
      const match = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!match || !match[1] || !match[2] || !match[3]) return false;
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10);
      const day = parseInt(match[3], 10);
      if (month < 1 || month > 12) return false;
      const daysInMonth: number[] = [31, (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      const monthIndex = month - 1;
      const maxDay = daysInMonth[monthIndex];
      if (maxDay === undefined) return false;
      return day >= 1 && day <= maxDay;
    }, 'Data inválida (ex: 30 de fevereiro não existe)')
    .refine(isDateTodayOrFuture, 'Data não pode ser no passado')
    .refine((value) => !isWeekdayClosed(value), 'O restaurante não funciona às segundas-feiras'),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Horário deve estar no formato HH:mm')
    .refine((v): v is typeof ALLOWED_TIMES[number] => ALLOWED_TIMES.some((time) => time === v), 'Horário não disponível'),
  guests: z.coerce.number().int().min(1, 'Mínimo de 1 pessoa').max(20, 'Máximo de 20 pessoas por reserva online'),
  experience: z.enum(EXPERIENCE_VALUES).default('salao'),
  notes: z.string().trim().max(500, 'Observação muito longa').optional().default(''),
}).strict();

export type CreateReservationInput = z.infer<typeof createReservationSchema> & {
  experience: ExperienceValue;
};

export const loginSchema = z.object({
  email: z.string().trim().email('E-mail inválido').max(200),
  password: passwordSchema,
}).strict();

export type LoginInput = z.infer<typeof loginSchema>;

export const updateReservationStatusSchema = z.object({
  status: z.enum(['PENDENTE', 'CONFIRMADA', 'CANCELADA', 'CONCLUIDA']),
}).strict();

export const listReservationsQuerySchema = z.object({
  status: z.enum(['PENDENTE', 'CONFIRMADA', 'CANCELADA', 'CONCLUIDA']).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: resourceIdSchema,
}).strict();

export const slugParamSchema = z.object({
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido'),
}).strict();

// Schemas para cardápio
export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  slug: z.string().trim().min(1, 'Slug é obrigatório').max(100, 'Slug muito longo').regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
  description: z.string().trim().max(500, 'Descrição muito longa').optional().nullable(),
  japaneseTitle: z.string().trim().max(100, 'Título japonês muito longo').optional().nullable(),
  sortOrder: orderSchema.default(0),
  active: z.boolean().default(true),
}).strict();

const categorySchemaShape = categorySchema.shape;

export const updateCategorySchema = z.object(categorySchemaShape).partial().strict().refine(value => Object.keys(value).length > 0, 'Informe ao menos um campo');

export type CategoryInput = z.infer<typeof categorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

const productSchemaBase = z.object({
  categoryId: resourceIdSchema,
  name: z.string().trim().min(1, 'Nome é obrigatório').max(200, 'Nome muito longo'),
  slug: z.string().trim().min(1, 'Slug é obrigatório').max(200, 'Slug muito longo').regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
  japaneseName: z.string().trim().max(100, 'Nome japonês muito longo').optional().nullable(),
  description: z.string().trim().min(1, 'Descrição é obrigatória').max(2000, 'Descrição muito longa'),
  priceCents: z.number().int().positive('Preço deve ser positivo').max(2_147_483_647).optional().nullable(),
  priceOnRequest: z.boolean().default(false),
  pairing: z.string().trim().max(500, 'Harmonização muito longa').optional().nullable(),
  tag: z.string().trim().max(50, 'Tag muito longa').optional().nullable(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: orderSchema.default(0),
}).strict();

export const productSchema = productSchemaBase.refine((data) => data.priceCents !== null && data.priceCents !== undefined || data.priceOnRequest, {
  message: 'Defina o preço em centavos ou marque "Sob consulta"',
  path: ['priceCents'],
});

export const updateProductSchema = productSchemaBase.partial().strict().refine(value => Object.keys(value).length > 0, 'Informe ao menos um campo');

export type ProductInput = z.infer<typeof productSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const productImageSchema = z.object({
  productId: resourceIdSchema,
  storageKey: z.string().min(1, 'Chave de armazenamento é obrigatória'),
  url: z.string().url('URL inválida'),
  altText: z.string().trim().max(200, 'Texto alternativo muito longo').optional().nullable(),
  sortOrder: orderSchema.default(0),
}).strict();

export type ProductImageInput = z.infer<typeof productImageSchema>;

// Query schemas para listagem pública do cardápio
export const menuCategoriesQuerySchema = z.object({}).strict();

export const menuProductsQuerySchema = z.object({
  category: z.string().trim().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  search: z.string().trim().max(120).optional(),
  featured: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  sortBy: z.enum(['sortOrder', 'name', 'createdAt']).default('sortOrder'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
}).strict();

export const activeBodySchema = z.object({ active: z.boolean() }).strict();
export const featuredBodySchema = z.object({ featured: z.boolean() }).strict();
export const changeCategoryBodySchema = z.object({ categoryId: resourceIdSchema }).strict();
export const priceBodySchema = z.object({
  priceCents: z.number().int().positive().max(2_147_483_647).nullable(),
  priceOnRequest: z.boolean(),
}).strict().refine((value) => value.priceOnRequest || value.priceCents !== null, {
  message: 'Defina o preço ou marque Sob consulta', path: ['priceCents'],
});
export const reorderBodySchema = z.array(z.object({
  id: resourceIdSchema, sortOrder: orderSchema,
}).strict()).min(1).max(200).refine(items => new Set(items.map(item => item.id)).size === items.length, 'IDs duplicados');
export const adminProductsQuerySchema = z.object({
  categoryId: resourceIdSchema.optional(),
  search: z.string().trim().max(120).optional(),
  active: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  featured: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['sortOrder', 'name', 'createdAt']).default('sortOrder'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
}).strict();
export const updateImageBodySchema = z.object({
  altText: z.string().trim().max(200).nullable().optional(),
  sortOrder: orderSchema.optional(),
}).strict();
export const auditQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
}).strict();
export const auditEntityParamSchema = z.object({
  entityType: z.string().trim().min(1).max(80).regex(/^[A-Za-z]+$/),
  entityId: z.string().trim().min(1).max(100),
}).strict();

export const changePasswordSchema = z.object({
  currentPassword: passwordSchema,
  newPassword: passwordSchema.refine(value => value.length >= 12, 'Nova senha deve ter pelo menos 12 caracteres'),
}).strict();
