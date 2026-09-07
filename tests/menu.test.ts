import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getProductsPage, clearDataCache } from '../src/services/dataService';
import { resolveProductImage, handleImageError } from '../src/utils/productImage';
import * as api from '../src/services/api';
vi.mock('../src/services/api', async original => ({ ...await original<typeof import('../src/services/api')>(), getProducts: vi.fn() }));
beforeEach(() => { vi.clearAllMocks(); clearDataCache(); });
describe('Cardápio e imagens', () => {
  it('entrega a primeira página sem buscar as demais até serem solicitadas', async () => {
    const item = { id: 'p1', name: 'Produto', slug: 'novo', categoryId: 'c1', categorySlug: 'sushi',
      japaneseName: null, description: 'Descrição', priceCents: 1000, priceOnRequest: false,
      pairing: null, tag: null, featured: false, sortOrder: 0, images: [] };
    vi.mocked(api.getProducts).mockResolvedValueOnce({ items: [item], total: 51, page: 1, pageSize: 50, totalPages: 2 })
      .mockResolvedValueOnce({ items: [{ ...item, id: 'p51' }], total: 51, page: 2, pageSize: 50, totalPages: 2 });
    const first = await getProductsPage();
    expect(first.items.map(product => product.id)).toEqual(['p1']);
    expect(api.getProducts).toHaveBeenCalledTimes(1);
    const result = await getProductsPage(undefined, undefined, 2);
    expect(result.items.map(product => product.id)).toEqual(['p51']);
    expect(api.getProducts).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2, pageSize: 12 }));
  });
  it('compartilha requisições simultâneas e invalida após edição', async () => {
    vi.mocked(api.getProducts).mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 12, totalPages: 0 });
    await Promise.all([getProductsPage(), getProductsPage()]);
    expect(api.getProducts).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('menu-updated'));
    await getProductsPage();
    expect(api.getProducts).toHaveBeenCalledTimes(2);
  });
  it('permite tentar novamente após erro e mantém filtros separados', async () => {
    vi.mocked(api.getProducts).mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 12, totalPages: 0 });
    await expect(getProductsPage()).rejects.toThrow('offline');
    await getProductsPage();
    await getProductsPage('sushi', 'salmão');
    expect(api.getProducts).toHaveBeenCalledTimes(3);
    expect(api.getProducts).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'sushi', search: 'salmão' }));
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
