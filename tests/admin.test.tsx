import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminApp from '../src/admin/AdminApp';
import * as api from '../src/services/api';

vi.mock('../src/services/api', async importOriginal => {
  const actual = await importOriginal<typeof import('../src/services/api')>();
  return { ...actual, adminMe: vi.fn(), adminLogin: vi.fn(), adminLogout: vi.fn(),
    adminListReservations: vi.fn(), adminListCategories: vi.fn(), adminListProducts: vi.fn(),
    adminGetAuditLogs: vi.fn(), adminUpdateProduct: vi.fn() };
});
const category = { id: 'sushi', name: 'Sushi', slug: 'sushi', active: true, description: null, japaneseTitle: null, sortOrder: 0, createdAt: '', updatedAt: '' };
const product = { id: 'prod-sushi-01', categoryId: 'sushi', category, slug: 'sushi-teste', name: 'Sushi teste',
  description: 'Descrição', japaneseName: null, priceCents: 4200, priceOnRequest: false, pairing: null,
  tag: null, featured: false, active: true, sortOrder: 0, images: [], createdAt: '', updatedAt: '' };
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.adminMe).mockResolvedValue(null);
  vi.mocked(api.adminLogin).mockResolvedValue({ email: 'owner@example.test' });
  vi.mocked(api.adminLogout).mockResolvedValue(undefined);
  vi.mocked(api.adminListReservations).mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 20 });
  vi.mocked(api.adminListCategories).mockResolvedValue([category]);
  vi.mocked(api.adminListProducts).mockResolvedValue({ items: [product], total: 1, page: 1, pageSize: 20 });
  vi.mocked(api.adminGetAuditLogs).mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 50 });
  vi.mocked(api.adminUpdateProduct).mockResolvedValue(product);
});
function mount(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/admin/*" element={<AdminApp />} />
    <Route path="*" element={<p>Site público</p>} />
  </Routes></MemoryRouter>);
}
describe('Rotas reais do painel', () => {
  it('uma consulta antiga de sessão não desfaz um login que acabou de concluir', async () => {
    let completeInitial!: (value: null) => void;
    vi.mocked(api.adminMe).mockImplementationOnce(() => new Promise(resolve => { completeInitial = resolve; }));
    const user = userEvent.setup();
    mount('/admin/login');
    await user.type(screen.getByLabelText('E-mail'), 'owner@example.test');
    await user.type(screen.getByLabelText('Senha'), 'SenhaSomenteTeste123!');
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    await user.click(screen.getByRole('button', { name: 'Acessar Painel' }));
    await screen.findByRole('heading', { name: 'Dashboard' });
    await act(async () => { completeInitial(null); });
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });
  it('renderiza conteúdo cadastrado como texto, sem executar HTML', async () => {
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    const name = '<img src=x onerror=alert(1)>';
    vi.mocked(api.adminListProducts).mockResolvedValue({ items: [{ ...product, name }], total: 1, page: 1, pageSize: 20 });
    mount('/admin/products');
    expect(await screen.findByText(name)).toBeTruthy();
    expect(screen.getByRole('table').querySelectorAll('img,script')).toHaveLength(0);
  });
  it.each(['/admin', '/admin/', '/admin/login', '/admin/products', '/admin/nao-existe'])('abre login ao acessar %s sem sessão', async path => {
    mount(path);
    expect(await screen.findByRole('button', { name: 'Acessar Painel' })).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.getByLabelText('Senha')).toBeTruthy();
  });
  it('mostra erro recuperável quando a API está fora do ar', async () => {
    vi.mocked(api.adminMe).mockRejectedValue(new Error('offline'));
    mount('/admin');
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível conectar');
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });
  it('faz login e abre dashboard', async () => {
    const user = userEvent.setup();
    mount('/admin/login');
    await user.type(screen.getByLabelText('E-mail'), 'owner@example.test');
    await user.type(screen.getByLabelText('Senha'), 'SenhaSomenteTeste123!');
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    await user.click(screen.getByRole('button', { name: 'Acessar Painel' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
    expect(api.adminLogin).toHaveBeenCalledWith('owner@example.test', 'SenhaSomenteTeste123!');
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
  it.each([
    ['/admin/dashboard', 'Dashboard'], ['/admin/products', 'Produtos'], ['/admin/categories', 'Categorias'],
    ['/admin/reservations', 'Reservas'], ['/admin/audit', 'Auditoria'], ['/admin/settings', 'Configurações'],
  ])('abre link direto autenticado %s', async (path, title) => {
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    mount(path);
    expect(await screen.findByRole('heading', { name: title, exact: true })).toBeTruthy();
  });
  it('edita produto existente pelo painel', async () => {
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    const user = userEvent.setup();
    mount('/admin/products');
    await user.click(await screen.findByRole('button', { name: 'Editar Sushi teste' }));
    const name = screen.getByLabelText('Nome', { exact: true });
    await user.clear(name); await user.type(name, 'Sushi atualizado');
    const save = screen.getByRole('button', { name: /Salvar/i });
    await user.click(save);
    await waitFor(() => expect(api.adminUpdateProduct).toHaveBeenCalledWith('prod-sushi-01', expect.objectContaining({ name: 'Sushi atualizado', priceCents: 4200 })));
  });
  it('remove a área protegida quando a sessão expira', async () => {
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    mount('/admin/dashboard');
    await screen.findByRole('heading', { name: 'Dashboard' });
    window.dispatchEvent(new Event('admin-session-expired'));
    expect(await screen.findByRole('button', { name: 'Acessar Painel' })).toBeTruthy();
  });
  it('exibe falha no logout sem fingir que a sessão encerrou', async () => {
    vi.mocked(api.adminMe).mockResolvedValue({ email: 'owner@example.test' });
    vi.mocked(api.adminLogout).mockRejectedValueOnce(new Error('offline'));
    const user = userEvent.setup();
    mount('/admin/dashboard');
    await user.click(await screen.findByRole('button', { name: 'Sair' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível encerrar');
  });
});
