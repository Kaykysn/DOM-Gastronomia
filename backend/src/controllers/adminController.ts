import type { Request, Response } from 'express';
import * as adminService from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import type { 
  categorySchema, 
  updateCategorySchema, 
  productSchema, 
  updateProductSchema,
  productImageSchema,
  changePasswordSchema 
} from '../validation/schemas.js';
import type { z } from 'zod';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { clearSessionCookie } from '../middleware/auth.js';

// Helper para obter adminId da sessão
function getAdminId(req: Request): string {
  return req.admin!.sub;
}

// ===== CATEGORIAS =====

export const listCategories = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const categories = await adminService.listAdminCategories();
  res.status(200).json(categories);
});

export const createCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const input = req.body as z.infer<typeof categorySchema>;
  const category = await adminService.createCategory(input, { adminId: getAdminId(req) });
  res.status(201).json(category);
});

export const getCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const category = await adminService.listAdminCategories().then(cats => cats.find(c => c.id === id));
  
  if (!category) {
    res.status(404).json({ error: 'Categoria não encontrada.' });
    return;
  }
  
  res.status(200).json(category);
});

export const updateCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const input = req.body as z.infer<typeof updateCategorySchema>;
  const category = await adminService.updateCategory(id, input, { adminId: getAdminId(req) });
  
  if (!category) {
    res.status(404).json({ error: 'Categoria não encontrada.' });
    return;
  }
  
  res.status(200).json(category);
});

export const toggleCategoryActive = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const { active } = req.body as { active: boolean };
  
  if (typeof active !== 'boolean') {
    throw new AppError(400, 'Campo "active" deve ser booleano.');
  }
  
  const category = await adminService.toggleCategoryActive(id, active, { adminId: getAdminId(req) });
  
  if (!category) {
    res.status(404).json({ error: 'Categoria não encontrada.' });
    return;
  }
  
  res.status(200).json(category);
});

export const reorderCategories = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const updates = req.body as Array<{ id: string; sortOrder: number }>;
  
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new AppError(400, 'Array de atualizações é obrigatório.');
  }
  
  for (const u of updates) {
    if (!u.id || typeof u.sortOrder !== 'number') {
      throw new AppError(400, 'Cada item deve ter id e sortOrder.');
    }
  }
  
  const categories = await adminService.reorderCategories(updates, { adminId: getAdminId(req) });
  res.status(200).json(categories);
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  
  try {
    const result = await adminService.deleteCategory(id, { adminId: getAdminId(req) });
    if (!result) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error && error.message.includes('possui produtos')) {
      throw new AppError(409, error.message);
    }
    throw error;
  }
});

// ===== PRODUTOS =====

export const listProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  // validate() já converte paginação e booleanos; não reinterpretar como strings.
  const params = req.query as unknown as Parameters<typeof adminService.listAdminProducts>[0];
  const result = await adminService.listAdminProducts(params);
  res.status(200).json(result);
});

export const getProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const product = await adminService.getAdminProductById(id);
  
  if (!product) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  
  res.status(200).json(product);
});

export const createProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const input = req.body as z.infer<typeof productSchema>;
  const product = await adminService.createProduct(input, { adminId: getAdminId(req) });
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const input = req.body as z.infer<typeof updateProductSchema>;
  const product = await adminService.updateProduct(id, input, { adminId: getAdminId(req) });
  
  if (!product) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  
  res.status(200).json(product);
});

export const toggleProductActive = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const { active } = req.body as { active: boolean };
  
  if (typeof active !== 'boolean') {
    throw new AppError(400, 'Campo "active" deve ser booleano.');
  }
  
  const product = await adminService.toggleProductActive(id, active, { adminId: getAdminId(req) });
  
  if (!product) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  
  res.status(200).json(product);
});

export const toggleProductFeatured = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const { featured } = req.body as { featured: boolean };
  
  if (typeof featured !== 'boolean') {
    throw new AppError(400, 'Campo "featured" deve ser booleano.');
  }
  
  const product = await adminService.toggleProductFeatured(id, featured, { adminId: getAdminId(req) });
  
  if (!product) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  
  res.status(200).json(product);
});

export const updateProductPrice = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const { priceCents, priceOnRequest } = req.body as { priceCents: number | null; priceOnRequest: boolean };
  
  if (typeof priceOnRequest !== 'boolean') {
    throw new AppError(400, 'Campo "priceOnRequest" deve ser booleano.');
  }
  
  if (priceCents !== null && (typeof priceCents !== 'number' || priceCents <= 0)) {
    throw new AppError(400, 'priceCents deve ser número positivo ou null.');
  }
  
  try {
    const product = await adminService.updateProductPrice(id, priceCents, priceOnRequest, { adminId: getAdminId(req) });
    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado.' });
      return;
    }
    res.status(200).json(product);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Defina o preço')) {
      throw new AppError(400, error.message);
    }
    throw error;
  }
});

export const changeProductCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const { categoryId } = req.body as { categoryId: string };
  
  if (!categoryId) {
    throw new AppError(400, 'categoryId é obrigatório.');
  }
  
  try {
    const product = await adminService.changeProductCategory(id, categoryId, { adminId: getAdminId(req) });
    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado.' });
      return;
    }
    res.status(200).json(product);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Categoria não encontrada')) {
      throw new AppError(404, error.message);
    }
    throw error;
  }
});

export const reorderProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const updates = req.body as Array<{ id: string; sortOrder: number }>;
  
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new AppError(400, 'Array de atualizações é obrigatório.');
  }
  
  for (const u of updates) {
    if (!u.id || typeof u.sortOrder !== 'number') {
      throw new AppError(400, 'Cada item deve ter id e sortOrder.');
    }
  }
  
  const result = await adminService.reorderProducts(updates, { adminId: getAdminId(req) });
  res.status(200).json(result);
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const product = await adminService.getAdminProductById(id);
  if (!product) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  const result = await adminService.deleteProduct(id, { adminId: getAdminId(req) });
  
  if (!result) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  
  res.status(200).json(result);
});

// ===== IMAGENS DE PRODUTO =====

export const addProductImage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const input = req.body as z.infer<typeof productImageSchema>;
  const image = await adminService.addProductImage(input, { adminId: getAdminId(req) });
  res.status(201).json(image);
});

export const updateProductImage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const input = req.body as Partial<z.infer<typeof productImageSchema>>;
  const image = await adminService.updateProductImage(id, input, { adminId: getAdminId(req) });
  
  if (!image) {
    res.status(404).json({ error: 'Imagem não encontrada.' });
    return;
  }
  
  res.status(200).json(image);
});

export const deleteProductImage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const { prisma } = await import('../lib/prisma.js');
  const existing = await prisma.productImage.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ error: 'Imagem não encontrada.' });
    return;
  }
  const result = await adminService.deleteProductImage(id, { adminId: getAdminId(req) });
  
  if (!result) {
    res.status(404).json({ error: 'Imagem não encontrada.' });
    return;
  }
  
  res.status(200).json(result);
});

export const reorderProductImages = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const updates = req.body as Array<{ id: string; sortOrder: number }>;
  
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new AppError(400, 'Array de atualizações é obrigatório.');
  }
  
  for (const u of updates) {
    if (!u.id || typeof u.sortOrder !== 'number') {
      throw new AppError(400, 'Cada item deve ter id e sortOrder.');
    }
  }
  
  const result = await adminService.reorderProductImages(updates, { adminId: getAdminId(req) });
  res.status(200).json(result);
});

// ===== UPLOAD DE IMAGEM =====

export const uploadImage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  // Multer coloca o arquivo em req.file
  const file = req.file;
  
  if (!file) {
    throw new AppError(400, 'Nenhum arquivo enviado.');
  }
  
  const { id: productId } = req.params as { id: string };
  const product = await adminService.getAdminProductById(productId);
  if (!product) throw new AppError(404, 'Produto não encontrado.');
  if (product.images.length >= 10) throw new AppError(409, 'Limite de 10 imagens por produto.');
  const { uploadImage: doUpload, deleteImage: deleteStoredImage } = await import('../services/uploadService.js');
  const { altText } = req.body as { altText?: string };
  if (Object.keys(req.body).some(key => key !== 'altText') ||
      (altText !== undefined && (typeof altText !== 'string' || altText.length > 200))) {
    throw new AppError(400, 'Texto alternativo inválido (máximo de 200 caracteres).');
  }
  
  const result = await doUpload(file.buffer, file.originalname, file.mimetype, {
      folder: 'dom-gastronomia/products',
      altText: altText || undefined,
  });
    
  try {
      const image = await adminService.addProductImage({
        productId,
        storageKey: result.storageKey,
        url: result.url,
        altText: altText || product.name,
        sortOrder: product.images.length,
      }, { adminId: getAdminId(req) });
      res.status(201).json(image);
  } catch (error) {
    await deleteStoredImage(result.storageKey).catch(async () => {
      const { prisma } = await import('../lib/prisma.js');
      await prisma.storageDeletion.upsert({ where: { storageKey: result.storageKey },
        create: { storageKey: result.storageKey }, update: {} });
    });
    throw error;
  }
});

// ===== AUTENTICAÇÃO ADMIN (extensão) =====

export const changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const input = req.body as z.infer<typeof changePasswordSchema>;
  const adminId = getAdminId(req);
  
  const admin = await adminService.getAdminById(adminId);
  if (!admin) {
    throw new AppError(404, 'Administrador não encontrado.');
  }
  
  const valid = await verifyPassword(input.currentPassword, admin.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Senha atual incorreta.');
  }
  
  const newHash = await hashPassword(input.newPassword);
  
  const { prisma } = await import('../lib/prisma.js');
  await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "admins" WHERE "id" = ${adminId} FOR UPDATE`;
    const changed = await tx.admin.updateMany({ where: { id: adminId, passwordHash: admin.passwordHash }, data: { passwordHash: newHash } });
    if (changed.count !== 1) throw new AppError(409, 'A senha foi alterada em outra sessão. Faça login novamente.');
    await tx.adminSession.updateMany({ where: { adminId, revokedAt: null }, data: { revokedAt: new Date() } });
    await tx.auditLog.create({
      data: { adminId, action: 'CHANGE_PASSWORD', entityType: 'Admin', entityId: adminId, metadata: {} },
    });
  });
  
  // Invalidar sessão atual (forçar novo login)
  clearSessionCookie(res);
  
  res.status(200).json({ message: 'Senha alterada com sucesso. Faça login novamente.' });
});

// ===== AUDITORIA =====

export const getAuditLogs = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { page, pageSize } = req.query as unknown as { page: number; pageSize: number };
  const logs = await adminService.getRecentAuditLogs(page, pageSize);
  res.status(200).json(logs);
});

export const getAuditLogsByEntity = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { entityType, entityId } = req.params as { entityType: string; entityId: string };
  const logs = await adminService.getAuditLogsByEntity(entityType, entityId);
  res.status(200).json(logs);
});
