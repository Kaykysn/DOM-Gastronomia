import { ResponsiveImage } from '../common/ResponsiveImage';
import { useState, useEffect, useRef } from 'react';
import { getCategories, getProductsPage } from '../../services/dataService';
import type { Product, MenuCategory } from '../../types';
import { ProductCard } from './ProductCard';
import { Wine, X, Search, ChevronRight, Info } from 'lucide-react';
import { LoadingNotice } from '../common/LoadingNotice';
import { handleImageError } from '../../utils/productImage';

export const MenuSection = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('todos');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const generation = useRef(0);
  const pendingMore = useRef(false);

  useEffect(() => {
    let current = true;
    generation.current++;
    pendingMore.current = false;
    setLoadingMore(false);
    setMoreError(false);
    setLoading(true);
    setError(false);
    const timer = setTimeout(() => {
      Promise.all([getCategories(), getProductsPage(activeCategory, searchQuery)])
        .then(([categoryList, productList]) => {
          if (!current) return;
          setCategories([{ id: 'todos', name: 'Todos', description: '' }, ...categoryList]);
          setProducts(productList.items);
          setPage(productList.page);
          setTotalPages(productList.totalPages);
        })
        .catch(() => { if (current) setError(true); })
        .finally(() => { if (current) setLoading(false); });
    }, searchQuery ? 300 : 0);
    return () => { current = false; generation.current++; clearTimeout(timer); };
  }, [activeCategory, searchQuery, retryKey]);


  const loadMore = async () => {
    if (pendingMore.current || loading || page >= totalPages) return;
    pendingMore.current = true;
    const version = generation.current;
    setLoadingMore(true);
    setMoreError(false);
    try {
      const result = await getProductsPage(activeCategory, searchQuery, page + 1);
      if (version !== generation.current) return;
      setProducts(previous => {
        const ids = new Set(previous.map(product => product.id));
        return [...previous, ...result.items.filter(product => !ids.has(product.id))];
      });
      setPage(result.page);
      setTotalPages(result.totalPages);
    } catch {
      if (version === generation.current) setMoreError(true);
    } finally {
      if (version === generation.current) {
        pendingMore.current = false;
        setLoadingMore(false);
      }
    }
  };

  return (
    <section id="menu" className="relative py-32 bg-[#100A06] border-t border-[#FFF6E6]/[0.06] overflow-hidden">
      {/* Background Noturno Suave sem Verde */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#160D07] via-[#100A06] to-[#0B0704] pointer-events-none" />
      <div
        className="absolute top-1/4 right-0 w-[500px] h-[500px] pointer-events-none rounded-full blur-[130px] opacity-50"
        style={{
          background: 'radial-gradient(circle, rgba(221,135,54,0.14) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#140C07] border border-[#FFF6E6]/15 mb-4">
            <span className="font-['Shippori_Mincho',serif] text-xs text-[#E2E580]">献立</span>
            <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/80">
              Gastronomia & Carta
            </span>
          </div>

          <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-4xl sm:text-5xl md:text-6xl font-bold text-[#FFF6E6] tracking-wide uppercase mb-4">
            O MENU
          </h2>

          <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/70 leading-relaxed max-w-xl mx-auto">
            Uma seleção de criações autorais estruturada para receber os preparos da noite. Navegue pelas categorias ou busque seu prato favorito.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-10">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar insumo, corte ou harmonização..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-sm bg-[#140C07] border border-[#FFF6E6]/15 text-[#FFF6E6] placeholder-[#FFF6E6]/40 text-xs font-sans tracking-wide focus:outline-none focus:border-[#E2E580] transition-colors"
            />
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#FFF6E6]/40"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#FFF6E6]/40 hover:text-[#FFF6E6] cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Category Filter Bar: Outline Rice Translúcido, Ativo Wasabi, Hover Salmon/Wasabi */}
        <div className="flex items-center justify-start xl:justify-center overflow-x-auto pb-4 mb-14 gap-2.5 no-scrollbar border-b border-[#FFF6E6]/10 px-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-sm text-xs font-sans tracking-wider uppercase whitespace-nowrap transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-[#E2E580] text-[#080604] border border-[#E2E580] font-semibold shadow-lg shadow-[#E2E580]/15'
                    : 'bg-transparent text-[#FFF6E6]/75 border border-[#FFF6E6]/15 hover:border-[#FF8963]/60 hover:text-[#FFF6E6]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-[#FFF6E6]/60"><LoadingNotice label="Carregando cardápio..." /></div>
        ) : error ? (
          <div className="mx-auto max-w-md rounded-sm border border-[#FF8963]/30 bg-[#140C07]/70 py-12 text-center"><p className="mb-4 text-sm text-[#FFF6E6]/70">Não foi possível carregar o cardápio.</p><button onClick={() => setRetryKey((value) => value + 1)} className="text-xs uppercase tracking-wider text-[#E2E580]">Tentar novamente</button></div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#140C07]/70 rounded-sm border border-[#FFF6E6]/10 max-w-md mx-auto">
            <p className="text-sm font-sans text-[#FFF6E6]/70 mb-3">
              Nenhum prato encontrado para este filtro.
            </p>
            <button
              onClick={() => {
                setActiveCategory('todos');
                setSearchQuery('');
              }}
              className="text-xs text-[#E2E580] hover:underline uppercase tracking-wider font-sans cursor-pointer"
            >
              Ver todas as criações
            </button>
          </div>
        )}

        {!loading && !error && page < totalPages && (
          <div className="mt-8 text-center text-[#FFF6E6]/80">
            {moreError && <p role="alert" className="mb-3 text-sm">Não foi possível carregar os próximos pratos. Tente novamente.</p>}
            <button type="button" onClick={loadMore} disabled={loadingMore}
              className="rounded-sm border border-[#E2E580]/50 px-6 py-3 text-sm text-[#E2E580] disabled:opacity-50">
              {loadingMore ? 'Carregando...' : moreError ? 'Tentar carregar mais' : 'Carregar mais pratos'}
            </button>
          </div>
        )}

        {/* Live Seasonal Cardápio Notice */}
        <div className="mt-16 p-6 rounded-sm bg-[#140C07] border border-[#FFF6E6]/10 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left shadow-xl">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-full bg-[#100A06] text-[#E2E580] shrink-0">
              <Info size={20} />
            </div>
            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#FFF6E6]">
                Cardápio Vivo & Insumos Sazonais
              </h4>
              <p className="text-xs font-sans text-[#FFF6E6]/60 mt-0.5">
                Os peixes frescos e cortes nobres são selecionados diariamente. Consulte a equipe para saber os especiais fora da carta.
              </p>
            </div>
          </div>

          <a
            href="https://wa.me/5522998402503?text=Olá!%20Gostaria%20de%20consultar%20o%20menu%20atualizado%20do%20DOM%20Gastronomia%20para%20hoje."
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-sm bg-[#100A06] hover:bg-[#1E0E01] border border-[#FFF6E6]/20 text-[#FFF6E6] hover:text-[#E2E580] text-xs font-sans tracking-wider uppercase whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer"
          >
            <span>Consultar no WhatsApp</span>
            <ChevronRight size={14} />
          </a>
        </div>

      </div>

      {/* Product Inspection Modal em Preto Quente #120B06 */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080604]/90 backdrop-blur-md animate-fadeIn"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-[#120B06] border border-[#FFF6E6]/20 max-w-lg w-full rounded-sm overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#100A06]/80 text-[#FFF6E6]/80 hover:text-[#FFF6E6] cursor-pointer"
              aria-label="Fechar modal"
            >
              <X size={18} />
            </button>

            <div className="h-60 overflow-hidden relative">
              <ResponsiveImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover filter brightness-95"
                onError={handleImageError}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120B06] via-transparent to-transparent" />
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex gap-2">
                  {selectedProduct.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[9px] uppercase tracking-widest text-[#E2E580] font-sans font-semibold bg-[#100A06] px-2 py-0.5 rounded border border-[#E2E580]/20"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                {selectedProduct.japaneseName && (
                  <span className="font-['Shippori_Mincho',serif] text-xs text-[#FFF6E6]/40">
                    {selectedProduct.japaneseName}
                  </span>
                )}
              </div>

              <h3 className="font-['Cinzel',serif] text-xl font-bold text-[#FFF6E6] mb-3">
                {selectedProduct.name}
              </h3>

              <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/80 leading-relaxed mb-6">
                {selectedProduct.description}
              </p>

              {selectedProduct.pairing && (
                <div className="p-3.5 rounded-sm bg-[#100A06] border border-[#FFF6E6]/10 mb-6 flex items-start gap-3">
                  <Wine size={18} className="text-[#FF8963] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#FF8963] font-semibold">
                      Harmonização Sugerida
                    </span>
                    <p className="text-xs font-sans text-[#FFF6E6]/75 mt-0.5">
                      {selectedProduct.pairing}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[#FFF6E6]/10">
                <div>
                  <span className="text-[10px] uppercase font-sans text-[#FFF6E6]/40 block">
                    Preço
                  </span>
                  <span className="text-sm font-sans font-semibold text-[#FF8963]">
                    {selectedProduct.price}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-5 py-2.5 rounded-sm bg-[#E2E580] text-[#080604] font-sans text-xs font-semibold uppercase tracking-wider hover:bg-[#ECEE9D] transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
