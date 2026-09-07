import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import {
  menuCategoriesQuerySchema,
  menuProductsQuerySchema,
  slugParamSchema,
} from '../validation/schemas.js';
import { getCategories, getProducts, getProductBySlug } from '../controllers/menuController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// GET /api/menu/categories
router.get(
  '/categories',
  validate(menuCategoriesQuerySchema, 'query'),
  asyncHandler(getCategories),
);

// GET /api/menu/products
router.get(
  '/products',
  validate(menuProductsQuerySchema, 'query'),
  asyncHandler(getProducts),
);

// GET /api/menu/products/:slug
router.get(
  '/products/:slug',
  validate(slugParamSchema, 'params'),
  asyncHandler(getProductBySlug),
);

export default router;
