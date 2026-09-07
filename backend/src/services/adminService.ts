import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import type { CategoryInput, UpdateCategoryInput, ProductInput, UpdateProductInput, ProductImageInput } from '../validation/schemas.js';

interface AdminContext { adminId: string; }
const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
};
async function audit(tx: Prisma.TransactionClient, ctx: AdminContext, action: string, entityType: string, entityId: string, metadata: Prisma.InputJsonValue = {}) {
  await tx.auditLog.create({ data: { adminId: ctx.adminId, action, entityType, entityId, metadata } });
}
export function listAdminCategories() {
  return prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
}
export function createCategory(input: CategoryInput, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const category = await tx.category.create({ data: input });
    await audit(tx, ctx, 'CREATE', 'Category', category.id);
    return category;
  });
}
export function updateCategory(id: string, input: UpdateCategoryInput, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    if (!await tx.category.findUnique({ where: { id } })) return null;
    const category = await tx.category.update({ where: { id }, data: input });
    await audit(tx, ctx, 'UPDATE', 'Category', id);
    return category;
  });
}
export function toggleCategoryActive(id: string, active: boolean, ctx: AdminContext) {
  return updateCategory(id, { active }, ctx);
}
export async function reorderCategories(updates: Array<{ id: string; sortOrder: number }>, ctx: AdminContext) {
  await prisma.$transaction(async tx => {
    for (const { id, sortOrder } of updates) await tx.category.update({ where: { id }, data: { sortOrder } });
    await audit(tx, ctx, 'REORDER', 'Category', 'multiple', { updates });
  });
  return listAdminCategories();
}
export function deleteCategory(id: string, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const existing = await tx.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
    if (!existing) return null;
    if (existing._count.products) throw new AppError(409, 'Não é possível excluir categoria que possui produtos. Mova ou remova os produtos primeiro.');
    await tx.category.delete({ where: { id } });
    await audit(tx, ctx, 'DELETE', 'Category', id);
    return { ok: true };
  });
}
interface ProductListParams {
  categoryId?: string; search?: string; active?: boolean; featured?: boolean;
  page: number; pageSize: number; sortBy: string; sortOrder: 'asc' | 'desc';
}
export async function listAdminProducts(params: ProductListParams) {
  const where: Prisma.ProductWhereInput = {
    categoryId: params.categoryId, active: params.active, featured: params.featured,
    ...(params.search ? { OR: [
      { name: { contains: params.search, mode: 'insensitive' as const } },
      { description: { contains: params.search, mode: 'insensitive' as const } },
      { slug: { contains: params.search, mode: 'insensitive' as const } },
    ] } : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({ where, include: productInclude, orderBy: [{ [params.sortBy]: params.sortOrder }, { id: 'asc' }],
      skip: (params.page - 1) * params.pageSize, take: params.pageSize }),
    prisma.product.count({ where }),
  ]);
  return { items, total, page: params.page, pageSize: params.pageSize };
}
export function getAdminProductById(id: string) {
  return prisma.product.findUnique({ where: { id }, include: productInclude });
}
export function createProduct(input: ProductInput, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const product = await tx.product.create({ data: input });
    await audit(tx, ctx, 'CREATE', 'Product', product.id);
    return product;
  });
}
export function updateProduct(id: string, input: UpdateProductInput, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "products" WHERE "id" = ${id} FOR UPDATE`;
    const existing = await tx.product.findUnique({ where: { id } });
    if (!existing) return null;
    const price = input.priceCents === undefined ? existing.priceCents : input.priceCents;
    const onRequest = input.priceOnRequest ?? existing.priceOnRequest;
    if (price === null && !onRequest) throw new AppError(400, 'Defina o preço em centavos ou marque "Sob consulta".');
    const product = await tx.product.update({ where: { id }, data: input });
    await audit(tx, ctx, 'UPDATE', 'Product', id, { fields: Object.keys(input) });
    return product;
  });
}
export function toggleProductActive(id: string, active: boolean, ctx: AdminContext) { return updateProduct(id, { active }, ctx); }
export function toggleProductFeatured(id: string, featured: boolean, ctx: AdminContext) { return updateProduct(id, { featured }, ctx); }
export function updateProductPrice(id: string, priceCents: number | null, priceOnRequest: boolean, ctx: AdminContext) {
  return updateProduct(id, { priceCents, priceOnRequest }, ctx);
}
export function changeProductCategory(id: string, categoryId: string, ctx: AdminContext) { return updateProduct(id, { categoryId }, ctx); }
export async function reorderProducts(updates: Array<{ id: string; sortOrder: number }>, ctx: AdminContext) {
  await prisma.$transaction(async tx => {
    for (const { id, sortOrder } of updates) await tx.product.update({ where: { id }, data: { sortOrder } });
    await audit(tx, ctx, 'REORDER', 'Product', 'multiple', { updates });
  });
  return listAdminProducts({ page: 1, pageSize: 100, sortBy: 'sortOrder', sortOrder: 'asc' });
}
export function deleteProduct(id: string, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "products" WHERE "id" = ${id} FOR UPDATE`;
    const existing = await tx.product.findUnique({ where: { id }, include: { images: true } });
    if (!existing) return null;
    for (const image of existing.images) {
      await tx.storageDeletion.upsert({ where: { storageKey: image.storageKey }, create: { storageKey: image.storageKey }, update: {} });
    }
    await tx.product.delete({ where: { id } });
    await audit(tx, ctx, 'DELETE', 'Product', id);
    return { ok: true };
  });
}
export function addProductImage(input: ProductImageInput, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const rows = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "products" WHERE "id" = ${input.productId} FOR UPDATE`;
    if (!rows.length) throw new AppError(404, 'Produto não encontrado.');
    if (await tx.productImage.count({ where: { productId: input.productId } }) >= 10) {
      throw new AppError(409, 'Limite de 10 imagens por produto.');
    }
    const image = await tx.productImage.create({ data: input });
    await audit(tx, ctx, 'ADD_IMAGE', 'ProductImage', image.id, { productId: image.productId });
    return image;
  });
}
export function updateProductImage(id: string, input: Partial<ProductImageInput>, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const existing = await tx.productImage.findUnique({ where: { id } });
    if (!existing) return null;
    const image = await tx.productImage.update({ where: { id }, data: { altText: input.altText, sortOrder: input.sortOrder } });
    await audit(tx, ctx, 'UPDATE_IMAGE', 'ProductImage', id);
    return image;
  });
}
export function deleteProductImage(id: string, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const existing = await tx.productImage.findUnique({ where: { id } });
    if (!existing) return null;
    await tx.storageDeletion.upsert({ where: { storageKey: existing.storageKey }, create: { storageKey: existing.storageKey }, update: {} });
    await tx.productImage.delete({ where: { id } });
    await audit(tx, ctx, 'DELETE_IMAGE', 'ProductImage', id);
    return { ok: true };
  });
}
export function reorderProductImages(updates: Array<{ id: string; sortOrder: number }>, ctx: AdminContext) {
  return prisma.$transaction(async tx => {
    const images = await tx.productImage.findMany({ where: { id: { in: updates.map(item => item.id) } }, select: { productId: true } });
    if (images.length !== updates.length) throw new AppError(404, 'Imagem não encontrada.');
    if (new Set(images.map(image => image.productId)).size !== 1) throw new AppError(400, 'Reordene imagens de um produto por vez.');
    for (const { id, sortOrder } of updates) await tx.productImage.update({ where: { id }, data: { sortOrder } });
    await audit(tx, ctx, 'REORDER_IMAGES', 'ProductImage', 'multiple', { updates });
    return { ok: true };
  });
}
export function getAdminById(id: string) { return prisma.admin.findUnique({ where: { id } }); }
export function updateAdminPassword(id: string, passwordHash: string) { return prisma.admin.update({ where: { id }, data: { passwordHash } }); }
export async function getRecentAuditLogs(page = 1, pageSize = 50) {
  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({ skip: (page - 1) * pageSize, take: pageSize, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: { admin: { select: { id: true, email: true } } } }),
    prisma.auditLog.count(),
  ]);
  return { items, total, page, pageSize };
}
export function getAuditLogsByEntity(entityType: string, entityId: string) {
  return prisma.auditLog.findMany({ where: { entityType, entityId }, take: 100, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: { admin: { select: { id: true, email: true } } } });
}
