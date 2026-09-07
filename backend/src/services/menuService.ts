import { prisma } from '../lib/prisma.js';
import type { menuCategoriesQuerySchema, menuProductsQuerySchema } from '../validation/schemas.js';
import type { z } from 'zod';

// DTOs públicos (não expõem campos internos)
export interface PublicCategoryDTO {
  id: string;
  name: string;
  slug: string;
  japaneseTitle: string | null;
  description: string | null;
  sortOrder: number;
}

export interface PublicProductDTO {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  japaneseName: string | null;
  description: string;
  priceCents: number | null;
  priceOnRequest: boolean;
  pairing: string | null;
  tag: string | null;
  featured: boolean;
  sortOrder: number;
  images: PublicProductImageDTO[];
}

export interface PublicProductImageDTO {
  id: string;
  url: string;
  altText: string | null;
  sortOrder: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function toPublicCategoryDTO(category: {
  id: string;
  name: string;
  slug: string;
  japaneseTitle: string | null;
  description: string | null;
  sortOrder: number;
}): PublicCategoryDTO {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    japaneseTitle: category.japaneseTitle,
    description: category.description,
    sortOrder: category.sortOrder,
  };
}

function toPublicProductDTO(product: {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  category: { slug: string };
  japaneseName: string | null;
  description: string;
  priceCents: number | null;
  priceOnRequest: boolean;
  pairing: string | null;
  tag: string | null;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  images: Array<{
    id: string;
    url: string;
    altText: string | null;
    sortOrder: number;
  }>;
}): PublicProductDTO {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    categoryId: product.categoryId,
    categorySlug: product.category.slug,
    japaneseName: product.japaneseName,
    description: product.description,
    priceCents: product.priceCents,
    priceOnRequest: product.priceOnRequest,
    pairing: product.pairing,
    tag: product.tag,
    featured: product.featured,
    sortOrder: product.sortOrder,
    images: product.images.map(img => ({
      id: img.id,
      url: img.url,
      altText: img.altText,
      sortOrder: img.sortOrder,
    })),
  };
}

export async function getPublicCategories(_query: z.infer<typeof menuCategoriesQuerySchema>): Promise<PublicCategoryDTO[]> {
  const categories = await prisma.category.findMany({
    where: {
      active: true,
    },
    orderBy: { sortOrder: 'asc' },
  });

  return categories.map(toPublicCategoryDTO);
}

export async function getPublicProducts(query: z.infer<typeof menuProductsQuerySchema>): Promise<PaginatedResult<PublicProductDTO>> {
  const where: Record<string, unknown> = { active: true, category: { active: true } };

  if (query.category) {
    where.category = { slug: query.category, active: true };
  }

  if (query.featured !== undefined) {
    where.featured = query.featured;
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const orderBy: Record<string, 'asc' | 'desc'> = {};
  orderBy[query.sortBy] = query.sortOrder;

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { slug: true } },
        images: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: [orderBy, { id: 'asc' }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: items.map(toPublicProductDTO),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil(total / query.pageSize),
  };
}

export async function getPublicProductBySlug(slug: string): Promise<PublicProductDTO | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { slug: true, active: true } },
      images: { orderBy: { sortOrder: 'asc' } },
    },
  });

  if (!product || !product.active || !product.category.active) {
    return null;
  }

  return toPublicProductDTO(product);
}
