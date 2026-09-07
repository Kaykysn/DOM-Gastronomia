import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Edit, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  ApiError, adminCreateProduct, adminDeleteImage, adminDeleteProduct, adminListCategories,
  adminListProducts, adminToggleProductActive, adminToggleProductFeatured, adminUpdateProduct,
  adminUploadProductImage, type AdminCategory, type AdminProduct, type AdminProductInput,
} from '../../services/api';
import { handleImageError } from '../../utils/productImage';

type EditorState = { mode: 'create' | 'edit'; product?: AdminProduct } | null;

const emptyForm = (categoryId = ''): AdminProductInput => ({
  categoryId, name: '', slug: '', japaneseName: null, description: '', priceCents: null,
  priceOnRequest: false, pairing: null, tag: null, featured: false, active: true, sortOrder: 0,
});

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Não foi possível concluir a operação.';

function Field({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={`text-xs text-[#FFF6E6]/70 ${wide ? 'sm:col-span-2' : ''}`}>{label}{children}</label>;
}

const inputClass = 'mt-1 w-full rounded-sm border border-[#FFF6E6]/15 bg-[#080604] px-3 py-2 text-[#FFF6E6]';

function ProductEditor({ state, categories, onClose, onSaved }: {
  state: NonNullable<EditorState>; categories: AdminCategory[]; onClose: () => void; onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState<AdminProductInput>(() => state.product ? {
    categoryId: state.product.categoryId, name: state.product.name, slug: state.product.slug,
    japaneseName: state.product.japaneseName, description: state.product.description,
    priceCents: state.product.priceCents, priceOnRequest: state.product.priceOnRequest,
    pairing: state.product.pairing, tag: state.product.tag, featured: state.product.featured,
    active: state.product.active, sortOrder: state.product.sortOrder,
  } : emptyForm(categories[0]?.id));
  const [price, setPrice] = useState(state.product?.priceCents == null ? '' : (state.product.priceCents / 100).toFixed(2).replace('.', ','));
  const [altText, setAltText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof AdminProductInput>(key: K, value: AdminProductInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const normalizedPrice = price.trim().replace(',', '.');
    const priceCents = form.priceOnRequest ? null : Math.round(Number(normalizedPrice) * 100);
    if (!form.priceOnRequest && (!normalizedPrice || priceCents === null || !Number.isFinite(priceCents) || priceCents <= 0)) {
      setError('Informe um preço válido ou marque “Sob consulta”.'); return;
    }
    setSaving(true);
    try {
      const payload = { ...form, priceCents };
      if (state.mode === 'create') await adminCreateProduct(payload);
      else await adminUpdateProduct(state.product!.id, payload);
      await onSaved(); onClose();
    } catch (err) { setError(errorMessage(err)); } finally { setSaving(false); }
  }

  async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || !state.product) return;
    setUploading(true); setError(null);
    try {
      await adminUploadProductImage(state.product.id, file, altText || state.product.name);
      await onSaved(); onClose();
    } catch (err) { setError(errorMessage(err)); } finally { setUploading(false); }
  }

  async function removeImage(id: string) {
    if (!confirm('Excluir esta imagem?')) return;
    try { await adminDeleteImage(id); await onSaved(); onClose(); }
    catch (err) { setError(errorMessage(err)); }
  }

  return <div className="fixed inset-0 z-50 overflow-y-auto bg-[#080604]/90 p-4 backdrop-blur-md">
    <div className="mx-auto my-6 w-full max-w-3xl rounded-sm border border-[#FFF6E6]/15 bg-[#120B06] p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">{state.mode === 'create' ? 'Novo produto' : 'Editar produto'}</h2>
        <button onClick={onClose} aria-label="Fechar" className="text-[#FFF6E6]/60 hover:text-[#FFF6E6]"><X /></button>
      </div>
      <form onSubmit={save} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nome"><input required maxLength={200} value={form.name} onChange={(e) => set('name', e.target.value)} className={inputClass} /></Field>
        <Field label="Slug"><input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(e) => set('slug', e.target.value.toLowerCase())} className={inputClass} /></Field>
        <Field label="Categoria"><select required value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} className={inputClass}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field>
        <Field label="Nome japonês"><input maxLength={100} value={form.japaneseName ?? ''} onChange={(e) => set('japaneseName', e.target.value || null)} className={inputClass} /></Field>
        <Field label="Descrição" wide><textarea required maxLength={2000} rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={inputClass} /></Field>
        <Field label="Preço (R$)"><input disabled={form.priceOnRequest} inputMode="decimal" placeholder="89,90" value={price} onChange={(e) => setPrice(e.target.value)} className={`${inputClass} disabled:opacity-40`} /></Field>
        <label className="flex items-end gap-2 pb-2 text-xs text-[#FFF6E6]/70"><input type="checkbox" checked={form.priceOnRequest} onChange={(e) => set('priceOnRequest', e.target.checked)} className="accent-[#E2E580]" />Sob consulta</label>
        <Field label="Tag"><input maxLength={50} value={form.tag ?? ''} onChange={(e) => set('tag', e.target.value || null)} className={inputClass} /></Field>
        <Field label="Ordem"><input type="number" min="0" value={form.sortOrder ?? 0} onChange={(e) => set('sortOrder', Number(e.target.value))} className={inputClass} /></Field>
        <Field label="Harmonização" wide><input maxLength={500} value={form.pairing ?? ''} onChange={(e) => set('pairing', e.target.value || null)} className={inputClass} /></Field>
        <div className="flex gap-5 text-xs text-[#FFF6E6]/70 sm:col-span-2">
          <label><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} className="mr-2 accent-[#E2E580]" />Ativo</label>
          <label><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="mr-2 accent-[#E2E580]" />Destaque</label>
        </div>
        {state.product && <div className="border-t border-[#FFF6E6]/10 pt-4 sm:col-span-2">
          <p className="mb-3 text-xs uppercase tracking-wider text-[#FFF6E6]/60">Imagens</p>
          <div className="mb-3 flex flex-wrap gap-3">{state.product.images.map((image) => <div key={image.id} className="relative"><img src={image.url} alt={image.altText ?? state.product!.name} className="h-20 w-20 rounded object-cover" onError={handleImageError} /><button type="button" onClick={() => void removeImage(image.id)} aria-label="Excluir imagem" className="absolute -right-2 -top-2 rounded-full bg-[#AD2835] p-1 text-white"><Trash2 size={12} /></button></div>)}</div>
          <div className="flex flex-col gap-2 sm:flex-row"><input value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Texto alternativo" maxLength={200} className={`${inputClass} mt-0 flex-1 text-xs`} /><label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#160D07] px-4 py-2 text-xs text-[#E2E580]"><Upload size={14} />{uploading ? 'Enviando...' : 'Enviar imagem'}<input hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={uploadImage} /></label></div>
        </div>}
        {state.mode === 'create' && <p className="text-xs text-[#FFF6E6]/45 sm:col-span-2">Salve o produto e depois use “Editar” para enviar imagens.</p>}
        {error && <p role="alert" className="text-xs text-[#FF8963] sm:col-span-2">{error}</p>}
        <div className="flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={onClose} className="px-4 py-2 text-xs text-[#FFF6E6]/70">Cancelar</button><button disabled={saving || categories.length === 0} className="rounded-sm bg-[#E2E580] px-5 py-2 text-xs font-semibold text-[#080604] disabled:opacity-40">{saving ? 'Salvando...' : 'Salvar'}</button></div>
      </form>
    </div>
  </div>;
}

export const AdminProductsPage = () => {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editor, setEditor] = useState<EditorState>(null);
  const pageSize = 20;

  async function fetchProducts() {
    setLoading(true); setError(null);
    try {
      const [result, categoryList] = await Promise.all([adminListProducts({ search: search || undefined, page, pageSize, sortBy: 'sortOrder', sortOrder: 'asc' }), adminListCategories()]);
      setProducts(result.items); setTotal(result.total); setCategories(categoryList);
    } catch (err) { setError(errorMessage(err)); } finally { setLoading(false); }
  }
  useEffect(() => { void fetchProducts(); }, [page, search]);

  async function removeProduct(id: string) {
    if (!confirm('Excluir este produto e suas imagens?')) return;
    try { await adminDeleteProduct(id); await fetchProducts(); } catch (err) { setError(errorMessage(err)); }
  }
  async function updateFlag(action: () => Promise<AdminProduct>) {
    try { await action(); await fetchProducts(); } catch (err) { setError(errorMessage(err)); }
  }
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return <div className="p-8">
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6]">Produtos</h1><p className="mt-1 text-xs text-[#FFF6E6]/60">Gerenciar produtos, preços e imagens</p></div>
      <div className="flex gap-2"><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Buscar produtos..." className="w-64 rounded-sm border border-[#FFF6E6]/15 bg-[#120B06] px-3 py-2 text-xs text-[#FFF6E6]" /><button onClick={() => setEditor({ mode: 'create' })} disabled={categories.length === 0} className="flex items-center gap-2 rounded-sm bg-[#E2E580] px-4 py-2.5 text-xs font-semibold uppercase text-[#080604] disabled:opacity-40"><Plus size={16} />Novo produto</button></div>
    </div>
    {error && <p role="alert" className="mb-4 text-sm text-[#FF8963]">{error}</p>}
    {loading ? <div className="flex justify-center py-12"><Loader2 className="animate-spin text-[#E2E580]" /></div> : <div className="overflow-hidden rounded-sm border border-[#FFF6E6]/10 bg-[#120B06]">
      <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="border-b border-[#FFF6E6]/10 bg-[#100A06] text-left uppercase tracking-wider text-[#FFF6E6]/50"><th className="px-4 py-3">Imagem</th><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Categoria</th><th className="px-4 py-3">Preço</th><th className="px-4 py-3 text-center">Destaque</th><th className="px-4 py-3 text-center">Status</th><th className="px-4 py-3 text-right">Ações</th></tr></thead><tbody>
        {products.length === 0 ? <tr><td colSpan={7} className="px-4 py-10 text-center text-[#FFF6E6]/50">Nenhum produto encontrado.</td></tr> : products.map((product) => <tr key={product.id} className="border-b border-[#FFF6E6]/5"><td className="px-4 py-3">{product.images[0] ? <img src={product.images[0].url} alt={product.images[0].altText ?? product.name} className="h-12 w-16 rounded object-cover" onError={handleImageError} /> : <span className="text-[#FFF6E6]/30">Sem imagem</span>}</td><td className="px-4 py-3 font-medium text-[#FFF6E6]">{product.name}</td><td className="px-4 py-3 text-[#FFF6E6]/70">{product.category.name}</td><td className="px-4 py-3 text-[#FFF6E6]/70">{product.priceOnRequest || product.priceCents == null ? 'Sob consulta' : (product.priceCents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td><td className="px-4 py-3 text-center"><input type="checkbox" checked={product.featured} onChange={(e) => void updateFlag(() => adminToggleProductFeatured(product.id, e.target.checked))} className="accent-[#E2E580]" /></td><td className="px-4 py-3 text-center"><button onClick={() => void updateFlag(() => adminToggleProductActive(product.id, !product.active))} className={product.active ? 'text-[#E2E580]' : 'text-[#FFF6E6]/40'}>{product.active ? 'Ativo' : 'Inativo'}</button></td><td className="px-4 py-3"><div className="flex justify-end gap-2"><button onClick={() => setEditor({ mode: 'edit', product })} aria-label={`Editar ${product.name}`} className="p-2 text-[#FFF6E6]/60 hover:text-[#E2E580]"><Edit size={15} /></button><button onClick={() => void removeProduct(product.id)} aria-label={`Excluir ${product.name}`} className="p-2 text-[#FFF6E6]/60 hover:text-[#FF8963]"><Trash2 size={15} /></button></div></td></tr>)}
      </tbody></table></div>
      <div className="flex items-center justify-center gap-3 border-t border-[#FFF6E6]/10 p-4"><button disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="disabled:opacity-30"><ChevronLeft /></button><span className="text-xs text-[#FFF6E6]/60">Página {page} de {totalPages}</span><button disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} className="disabled:opacity-30"><ChevronRight /></button></div>
    </div>}
    {editor && <ProductEditor state={editor} categories={categories} onClose={() => setEditor(null)} onSaved={fetchProducts} />}
  </div>;
};
