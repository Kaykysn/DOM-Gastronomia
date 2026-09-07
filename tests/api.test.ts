import { afterEach, describe, expect, it, vi } from 'vitest';
import { adminListProducts, getProducts, adminUploadProductImage, ApiError } from '../src/services/api';
afterEach(() => vi.unstubAllGlobals());
describe('Cliente HTTP', () => {
  it('tolera inicialização demorada só na leitura pública e não repete escritas', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
    await getProducts();
    expect(timeout).toHaveBeenLastCalledWith(75_000);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(adminListProducts()).rejects.toBeInstanceOf(ApiError);
    expect(timeout).toHaveBeenLastCalledWith(15_000);
    await expect(adminUploadProductImage('id', new File(['x'], 'test.png'))).rejects.toBeInstanceOf(ApiError);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('envia cookie apenas para endpoints administrativos', async () => {
    const fetch = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ items: [], total: 0 }), { status: 200 })));
    vi.stubGlobal('fetch', fetch);
    await getProducts(); await adminListProducts();
    expect(fetch.mock.calls[0][1].credentials).toBe('omit');
    expect(fetch.mock.calls[1][1].credentials).toBe('include');
    expect(fetch.mock.calls[1][1].cache).toBe('no-store');
    expect(fetch.mock.calls[0][1].signal).toBeTruthy();
  });
  it('trata falta de conexão sem repassar erro interno', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('internal connection detail')));
    await expect(getProducts()).rejects.toThrow('Não foi possível conectar');
  });
  it('emite evento ao receber 401 em operação protegida', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"error":"Sessão expirada"}', { status: 401 })));
    const event = vi.fn(); window.addEventListener('admin-session-expired', event);
    await expect(adminListProducts()).rejects.toBeInstanceOf(ApiError);
    expect(event).toHaveBeenCalledOnce();
    window.removeEventListener('admin-session-expired', event);
  });
  it('não fixa Content-Type JSON ao enviar imagem', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 201 })); vi.stubGlobal('fetch', fetch);
    await adminUploadProductImage('prod-sushi-01', new File(['x'], 'test.png', { type: 'image/png' }));
    const options = fetch.mock.calls[0][1];
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.headers.has('Content-Type')).toBe(false);
    expect(options.signal).toBeTruthy();
  });
});
