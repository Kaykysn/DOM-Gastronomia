import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getProducts, clearDataCache } from '../src/services/dataService';
import { resolveProductImage, handleImageError } from '../src/utils/productImage';
import * as api from '../src/services/api';
vi.mock('../src/services/api', async original => ({ ...await original<typeof import('../src/services/api')>(), getProducts: vi.fn() }));
beforeEach(() => { vi.clearAllMocks(); clearDataCache(); });
describe('Cardápio e imagens', () => {
  it('carrega a segunda página e não some com produtos acima de 50', async () => {
    const item = { id: 'p1', name: 'Produto', slug: 'novo', categoryId: 'c1', categorySlug: 'sushi',
      japaneseName: null, description: 'Descrição', priceCents: 1000, priceOnRequest: false,
      pairing: null, tag: null, featured: false, sortOrder: 0, images: [] };
    vi.mocked(api.getProducts).mockResolvedValueOnce({ items: [item], total: 51, page: 1, pageSize: 50, totalPages: 2 })
      .mockResolvedValueOnce({ items: [{ ...item, id: 'p51' }], total: 51, page: 2, pageSize: 50, totalPages: 2 });
    const result = await getProducts();
    expect(result.map(product => product.id)).toEqual(['p1', 'p51']);
    expect(api.getProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2, pageSize: 50 }));
  });
  it('usa placeholder para URL executável e mantém URL HTTPS do provedor', () => {
    const image = { id: 'i', url: 'javascript:alert(1)', altText: null, sortOrder: 0 };
    expect(resolveProductImage('novo', [image])).toBe('/images/product-placeholder.svg');
    expect(resolveProductImage('novo', [{ ...image, url: 'https://res.cloudinary.com/demo/image.webp' }])).toContain('https://res.cloudinary.com/');
  });
  it('não entra em loop se até o placeholder falhar', () => {
    const image = document.createElement('img');
    image.setAttribute('src', '/images/product-placeholder.svg');
    const setter = vi.spyOn(image, 'src', 'set');
    handleImageError({ currentTarget: image } as React.SyntheticEvent<HTMLImageElement>);
    expect(setter).not.toHaveBeenCalled();
  });
});
