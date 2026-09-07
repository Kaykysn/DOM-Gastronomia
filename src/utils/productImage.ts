import { PRODUCTS_CATALOG } from '../data/menuData';
import type { PublicProductImage } from '../services/api';

const PLACEHOLDER_IMAGE = '/images/product-placeholder.svg';

const TEMPORARY_MOCK_PREFIX = '/api/admin/uploads/';

const imageBySlug = new Map<string, string>(
  PRODUCTS_CATALOG.map((product) => [product.slug, product.image]),
);

export function resolveProductImage(
  slug: string,
  images: PublicProductImage[],
): string {
  const databaseUrl = images[0]?.url?.trim();

  if (!databaseUrl) {
    return imageBySlug.get(slug) ?? PLACEHOLDER_IMAGE;
  }

  const isTemporaryMock = databaseUrl.startsWith(TEMPORARY_MOCK_PREFIX);

  if (!isTemporaryMock && (/^https:\/\//i.test(databaseUrl) || /^\/(?!\/)/.test(databaseUrl))) {
    return databaseUrl;
  }

  return imageBySlug.get(slug) ?? PLACEHOLDER_IMAGE;
}

export function handleImageError(event: React.SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget;
  if (img.getAttribute('src') !== PLACEHOLDER_IMAGE) {
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = PLACEHOLDER_IMAGE;
  }
}
