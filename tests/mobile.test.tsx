import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, act } from '@testing-library/react';
import { MenuSection } from '../src/components/menu/MenuSection';
import { ResponsiveImage, responsiveSources } from '../src/components/common/ResponsiveImage';
import { SakuraPetals } from '../src/components/effects/SakuraPetals';
import { handleImageError } from '../src/utils/productImage';
import * as data from '../src/services/dataService';
import type { Product } from '../src/types';
vi.mock('../src/services/dataService', () => ({ getCategories: vi.fn(), getProductsPage: vi.fn() }));
const product = (id: string): Product => ({ id, name: id, slug: id, category: 'sushi', description: 'Descrição', price: 'R$ 10,00', image: '/images/product-placeholder.svg', tags: [], available: true, featured: false });
const page = (id: string, current = 1) => ({ items: [product(id)], total: 24, totalPages: 2, page: current });
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(data.getCategories).mockResolvedValue([{ id: 'sushi', name: 'Sushi', description: '' }]);
});
afterEach(() => vi.unstubAllGlobals());

describe('Carregamento incremental do cardápio', () => {
  it('mostra pratos imediatamente e mantém a primeira página se carregar mais falhar', async () => {
    vi.mocked(data.getProductsPage).mockResolvedValueOnce(page('Primeiro prato'))
      .mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(page('Segundo prato', 2));
    render(<MenuSection />);
    expect(await screen.findByText('Primeiro prato')).toBeTruthy();
    expect(data.getProductsPage).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Carregar mais pratos' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Primeiro prato')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar carregar mais' }));
    expect(await screen.findByText('Segundo prato')).toBeTruthy();
    expect(screen.getByText('Primeiro prato')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Carregar mais pratos' })).toBeNull();
  });
  it('descarta resposta atrasada de carregar mais ao mudar a categoria', async () => {
    let finish!: (value: data.ProductPage) => void;
    vi.mocked(data.getProductsPage).mockResolvedValueOnce(page('Todos inicial'))
      .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
      .mockResolvedValueOnce({ ...page('Sushi filtrado'), totalPages: 1 });
    render(<MenuSection />);
    await screen.findByText('Todos inicial');
    fireEvent.click(screen.getByRole('button', { name: 'Carregar mais pratos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sushi', exact: true }));
    await screen.findByText('Sushi filtrado');
    await act(async () => finish(page('Resposta antiga', 2)));
    expect(screen.queryByText('Resposta antiga')).toBeNull();
    expect(screen.getByText('Sushi filtrado')).toBeTruthy();
  });
});

describe('Imagens e movimento no celular', () => {
  it('oferece imagens menores sem reescrever identificadores do Cloudinary', () => {
    expect(responsiveSources('https://images.unsplash.com/photo-test?w=2000&q=85')).toContain('w=480&q=75 480w');
    expect(responsiveSources('https://res.cloudinary.com/demo/image/upload/v1/products/id.jpg')).toBeUndefined();
    render(<ResponsiveImage src="https://images.unsplash.com/photo-test" alt="Prato" onError={handleImageError} />);
    const img = screen.getByRole('img') as HTMLImageElement;
    expect(img.srcset).toContain('480w');
    fireEvent.error(img);
    expect(img.srcset).toBe('');
    expect(img.getAttribute('src')).toBe('/images/product-placeholder.svg');
  });
  it('desenha decoração estática no mobile sem manter um loop de animação', async () => {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({ matches: query.includes('pointer: coarse'), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const frame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frame);
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const context = { clearRect: vi.fn(), save: vi.fn(), translate: vi.fn(), rotate: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), bezierCurveTo: vi.fn(), fill: vi.fn(), restore: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
    render(<SakuraPetals />);
    await waitFor(() => expect(frame).toHaveBeenCalledTimes(1));
    act(() => frame.mock.calls[0][0](0));
    expect(context.fill).toHaveBeenCalledTimes(4);
    expect(frame).toHaveBeenCalledTimes(1);
  });
});
