import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Loader2, X, ArrowUp, ArrowDown } from 'lucide-react';
import {
  ApiError,
  adminListCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminToggleCategoryActive,
  adminReorderCategories,
  adminDeleteCategory,
  type AdminCategory,
  type AdminCategoryInput,
} from '../../services/api';

export const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [formData, setFormData] = useState<AdminCategoryInput>({
    name: '',
    slug: '',
    description: '',
    japaneseTitle: '',
    sortOrder: 0,
    active: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminListCategories();
      setCategories(data);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingCategory) {
        await adminUpdateCategory(editingCategory.id, formData);
      } else {
        await adminCreateCategory(formData);
      }
      setShowForm(false);
      setEditingCategory(null);
      resetForm();
      fetchCategories();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category: AdminCategory) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      japaneseTitle: category.japaneseTitle || '',
      sortOrder: category.sortOrder,
      active: category.active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta categoria? Produtos vinculados impedirão a exclusão.')) return;
    try {
      await adminDeleteCategory(id);
      fetchCategories();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    }
  };

  const handleToggleActive = async (category: AdminCategory) => {
    try {
      await adminToggleCategoryActive(category.id, !category.active);
      fetchCategories();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    }
  };

  const handleReorder = async (fromIndex: number, toIndex: number) => {
    const newCategories = [...categories];
    const [removed] = newCategories.splice(fromIndex, 1);
    newCategories.splice(toIndex, 0, removed);
    
    const updates = newCategories.map((cat, index) => ({
      id: cat.id,
      sortOrder: index,
    }));
    
    try {
      await adminReorderCategories(updates);
      fetchCategories();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Não foi possível concluir a operação. Tente novamente.');
    }
  };

  const moveCategory = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < categories.length) {
      handleReorder(index, newIndex);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      japaneseTitle: '',
      sortOrder: categories.length,
      active: true,
    });
    setEditingCategory(null);
  };

  const handleNew = () => {
    resetForm();
    setShowForm(true);
  };

  return (
    <div className="p-8">
      {error && <p role="alert" className="mb-4 text-sm text-[#FF8963]">{error}</p>}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-['Cinzel',serif] text-3xl font-bold text-[#FFF6E6]">Categorias</h1>
          <p className="text-xs text-[#FFF6E6]/60 mt-1">Gerenciar categorias do cardápio</p>
        </div>
        <button
          onClick={handleNew}
          className="px-4 py-2.5 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Nova Categoria
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080604]/90 backdrop-blur-md">
          <div className="bg-[#120B06] border border-[#FFF6E6]/20 rounded-sm max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-[#FFF6E6]/10 flex items-center justify-between">
              <h2 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6]">
                {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
              </h2>
              <button
                onClick={() => { setShowForm(false); setEditingCategory(null); resetForm(); }}
                className="p-2 rounded text-[#FFF6E6]/70 hover:text-[#FFF6E6]"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                  Nome *
                </label>
                <input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                />
              </div>
              <div>
                <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                  Slug *
                </label>
                <input
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                  className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                />
              </div>
              <div>
                <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                  Título Japonês
                </label>
                <input
                  value={formData.japaneseTitle || ''}
                  onChange={(e) => setFormData({ ...formData, japaneseTitle: e.target.value })}
                  className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                />
              </div>
              <div>
                <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-sans uppercase tracking-wider text-[#FFF6E6]/70 mb-1.5">
                    Ordem
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value, 10) || 0 })}
                    className="w-full p-3 rounded-sm bg-[#100A06] border border-[#FFF6E6]/15 text-[#FFF6E6] text-xs font-sans focus:outline-none focus:border-[#E2E580]"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="active"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 accent-[#E2E580]"
                  />
                  <label htmlFor="active" className="text-xs font-sans text-[#FFF6E6]/70">
                    Ativa
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingCategory(null); resetForm(); }}
                  className="flex-1 px-4 py-2.5 rounded-sm bg-[#160D07] text-[#FFF6E6]/70 hover:text-[#FFF6E6] text-xs font-sans tracking-wider uppercase border border-[#FFF6E6]/10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Salvando...' : (editingCategory ? 'Atualizar' : 'Criar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080604]/90 backdrop-blur-md">
          <div className="bg-[#120B06] border border-[#FF8963]/30 rounded-sm max-w-md w-full p-6 shadow-2xl text-center">
            <p className="text-xs text-[#FF8963] mb-4">Confirma exclusão? Esta ação não pode ser desfeita.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2.5 rounded-sm bg-[#160D07] text-[#FFF6E6]/70 hover:text-[#FFF6E6] text-xs font-sans tracking-wider uppercase border border-[#FFF6E6]/10"
              >
                Cancelar
              </button>
              <button
                onClick={() => { handleDelete(deleteConfirm); setDeleteConfirm(null); }}
                className="px-4 py-2.5 rounded-sm bg-[#FF8963] hover:bg-[#FF6B3D] text-[#080604] font-sans font-semibold text-xs tracking-wider uppercase"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={32} className="text-[#E2E580] animate-spin" />
        </div>
      ) : (
        <div className="bg-[#120B06] border border-[#FFF6E6]/10 rounded-sm overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#100A06] border-b border-[#FFF6E6]/10">
                <th className="px-4 py-3 text-left w-10"></th>
                <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Nome</th>
                <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Slug</th>
                <th className="px-4 py-3 text-left font-sans uppercase tracking-wider text-[#FFF6E6]/50">Título JP</th>
                <th className="px-4 py-3 text-center font-sans uppercase tracking-wider text-[#FFF6E6]/50">Ordem</th>
                <th className="px-4 py-3 text-center font-sans uppercase tracking-wider text-[#FFF6E6]/50">Status</th>
                <th className="px-4 py-3 text-right font-sans uppercase tracking-wider text-[#FFF6E6]/50">Ações</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#FFF6E6]/50">
                    Nenhuma categoria cadastrada
                  </td>
                </tr>
              ) : (
                categories.map((category, index) => (
                  <tr key={category.id} className="border-b border-[#FFF6E6]/05">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => moveCategory(index, 'up')}
                        disabled={index === 0}
                        className="p-1 rounded text-[#FFF6E6]/40 hover:text-[#E2E580] disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => moveCategory(index, 'down')}
                        disabled={index === categories.length - 1}
                        className="p-1 rounded text-[#FFF6E6]/40 hover:text-[#E2E580] disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[#FFF6E6] font-medium">{category.name}</td>
                    <td className="px-4 py-3 text-[#FFF6E6]/70 font-mono">{category.slug}</td>
                    <td className="px-4 py-3 text-[#FFF6E6]/70">{category.japaneseTitle || '—'}</td>
                    <td className="px-4 py-3 text-center text-[#FFF6E6]/70">{category.sortOrder}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleActive(category)}
                        className={`px-3 py-1 rounded-sm text-xs font-sans ${
                          category.active
                            ? 'bg-[#E2E580]/20 text-[#E2E580] border border-[#E2E580]/30'
                            : 'bg-[#FFF6E6]/10 text-[#FFF6E6]/50 border border-[#FFF6E6]/20'
                        }`}
                      >
                        {category.active ? 'Ativa' : 'Inativa'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="p-1.5 rounded text-[#FFF6E6]/50 hover:text-[#E2E580] transition-colors"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(category.id)}
                          className="p-1.5 rounded text-[#FFF6E6]/50 hover:text-[#FF8960] transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
