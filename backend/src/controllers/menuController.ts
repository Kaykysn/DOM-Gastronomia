import type { Request, Response } from 'express';
import * as menuService from '../services/menuService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import type { menuCategoriesQuerySchema, menuProductsQuerySchema } from '../validation/schemas.js';
import type { z } from 'zod';

export const getCategories = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const query = req.query as unknown as z.infer<typeof menuCategoriesQuerySchema>;
  const categories = await menuService.getPublicCategories(query);
  res.status(200).json(categories);
});

export const getProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const query = req.query as unknown as z.infer<typeof menuProductsQuerySchema>;
  const result = await menuService.getPublicProducts(query);
  res.status(200).json(result);
});

export const getProductBySlug = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params as { slug: string };
  const product = await menuService.getPublicProductBySlug(slug);
  
  if (!product) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }
  
  res.status(200).json(product);
});