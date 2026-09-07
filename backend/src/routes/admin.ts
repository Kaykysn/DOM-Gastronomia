import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { requireTrustedOrigin } from '../middleware/csrfOriginCheck.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { upload, limitConcurrentUploads } from '../middleware/upload.js';
import {
  loginSchema,
  updateReservationStatusSchema,
  listReservationsQuerySchema,
  idParamSchema,
  categorySchema,
  updateCategorySchema,
  productSchema,
  updateProductSchema,
  changePasswordSchema,
  activeBodySchema,
  featuredBodySchema,
  changeCategoryBodySchema,
  priceBodySchema,
  reorderBodySchema,
  adminProductsQuerySchema,
  updateImageBodySchema,
  auditQuerySchema,
  auditEntityParamSchema,
} from '../validation/schemas.js';
import { login, logout, me } from '../controllers/authController.js';
import {
  listReservationsHandler,
  getReservationHandler,
  updateReservationStatusHandler,
} from '../controllers/reservationController.js';
import {
  listCategories,
  createCategory,
  getCategory,
  updateCategory,
  toggleCategoryActive,
  reorderCategories,
  deleteCategory,
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  toggleProductActive,
  toggleProductFeatured,
  updateProductPrice,
  changeProductCategory,
  reorderProducts,
  deleteProduct,
  updateProductImage,
  deleteProductImage,
  reorderProductImages,
  uploadImage,
  changePassword,
  getAuditLogs,
  getAuditLogsByEntity,
} from '../controllers/adminController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// --- Autenticação ---
router.post(
  '/auth/login',
  requireTrustedOrigin,
  rateLimit({ keyPrefix: 'login', windowMs: 15 * 60 * 1000, max: 8 }),
  validate(loginSchema, 'body'),
  asyncHandler(login),
);
router.post('/auth/logout', requireAuth, requireTrustedOrigin, asyncHandler(logout));
router.get('/auth/me', requireAuth, asyncHandler(me));
router.post(
  '/auth/change-password',
  requireAuth,
  requireTrustedOrigin,
  rateLimit({ keyPrefix: 'password', windowMs: 15 * 60 * 1000, max: 5 }),
  validate(changePasswordSchema, 'body'),
  asyncHandler(changePassword),
);

// --- Rotas abaixo exigem sessão de admin válida ---
router.use('/reservations', requireAuth, requireRole('ADMIN'));
router.use('/categories', requireAuth, requireRole('ADMIN'));
router.use('/products', requireAuth, requireRole('ADMIN'));
router.use('/images', requireAuth, requireRole('ADMIN'));
router.use('/audit', requireAuth, requireRole('ADMIN'));

// --- Reservas ---
router.get(
  '/reservations',
  validate(listReservationsQuerySchema, 'query'),
  asyncHandler(listReservationsHandler),
);

router.get(
  '/reservations/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(getReservationHandler),
);

router.patch(
  '/reservations/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(updateReservationStatusSchema, 'body'),
  asyncHandler(updateReservationStatusHandler),
);

// --- Categorias ---
router.get(
  '/categories',
  asyncHandler(listCategories),
);

router.post(
  '/categories',
  requireTrustedOrigin,
  validate(categorySchema, 'body'),
  asyncHandler(createCategory),
);

router.get(
  '/categories/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(getCategory),
);

router.patch(
  '/categories/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(updateCategorySchema, 'body'),
  asyncHandler(updateCategory),
);

router.patch(
  '/categories/:id/active',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(activeBodySchema, 'body'),
  asyncHandler(toggleCategoryActive),
);

router.post(
  '/categories/reorder',
  requireTrustedOrigin,
  validate(reorderBodySchema, 'body'),
  asyncHandler(reorderCategories),
);

router.delete(
  '/categories/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  asyncHandler(deleteCategory),
);

// --- Produtos ---
router.get(
  '/products',
  validate(adminProductsQuerySchema, 'query'),
  asyncHandler(listProducts),
);

router.get(
  '/products/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(getProduct),
);

router.post(
  '/products',
  requireTrustedOrigin,
  validate(productSchema, 'body'),
  asyncHandler(createProduct),
);

router.patch(
  '/products/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(updateProductSchema, 'body'),
  asyncHandler(updateProduct),
);

router.patch(
  '/products/:id/active',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(activeBodySchema, 'body'),
  asyncHandler(toggleProductActive),
);

router.patch(
  '/products/:id/featured',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(featuredBodySchema, 'body'),
  asyncHandler(toggleProductFeatured),
);

router.patch(
  '/products/:id/price',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(priceBodySchema, 'body'),
  asyncHandler(updateProductPrice),
);

router.patch(
  '/products/:id/category',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(changeCategoryBodySchema, 'body'),
  asyncHandler(changeProductCategory),
);

router.post(
  '/products/reorder',
  requireTrustedOrigin,
  validate(reorderBodySchema, 'body'),
  asyncHandler(reorderProducts),
);

router.delete(
  '/products/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  asyncHandler(deleteProduct),
);

// --- Imagens de Produto ---
router.post(
  '/products/:id/images',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  rateLimit({ keyPrefix: 'upload', windowMs: 60 * 1000, max: 10 }),
  limitConcurrentUploads,
  upload.single('file'),
  asyncHandler(uploadImage),
);

router.patch(
  '/images/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  validate(updateImageBodySchema, 'body'),
  asyncHandler(updateProductImage),
);

router.delete(
  '/images/:id',
  requireTrustedOrigin,
  validate(idParamSchema, 'params'),
  asyncHandler(deleteProductImage),
);

router.post(
  '/images/reorder',
  requireTrustedOrigin,
  validate(reorderBodySchema, 'body'),
  asyncHandler(reorderProductImages),
);

// --- Auditoria ---
router.get(
  '/audit/logs',
  validate(auditQuerySchema, 'query'),
  asyncHandler(getAuditLogs),
);

router.get(
  '/audit/logs/:entityType/:entityId',
  validate(auditEntityParamSchema, 'params'),
  asyncHandler(getAuditLogsByEntity),
);

export default router;
