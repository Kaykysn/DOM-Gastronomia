import { ResponsiveImage } from '../common/ResponsiveImage';
import { useEffect, useState } from 'react';
import { getFeaturedProducts } from '../../services/dataService';
import type { FeaturedDish } from '../../types';
import { ChevronLeft, ChevronRight, Wine, Sparkles } from 'lucide-react';
import { LoadingNotice } from '../common/LoadingNotice';
import { handleImageError } from '../../utils/productImage';

export const FeaturedDishes = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dishes, setDishes] = useState<FeaturedDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [retryKey, setRetryKey] = useState(0);
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(false);
    getFeaturedProducts().then(data => { if (current) { setDishes(data); setCurrentIndex(0); } })
      .catch(() => { if (current) setError(true); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [retryKey]);

  const prev = () => {
    setCurrentIndex((prev) => (prev === 0 ? dishes.length - 1 : prev - 1));
  };

  const next = () => {
    setCurrentIndex((prev) => (prev === dishes.length - 1 ? 0 : prev + 1));
  };

  const currentDish = dishes[currentIndex];

  if (loading) return <section className="bg-[#160D07] py-24 text-center text-[#FFF6E6]/60"><LoadingNotice label="Carregando destaques..." /></section>;
  if (error) return <section className="bg-[#160D07] py-24 text-center text-[#FFF6E6]/60"><p>Não foi possível carregar os destaques.</p><button className="mt-4 text-[#E2E580]" onClick={() => setRetryKey(value => value + 1)}>Tentar novamente</button></section>;
  if (!currentDish) return null;

  return (
    <section className="relative py-32 bg-[#160D07] border-t border-[#FFF6E6]/[0.06] overflow-hidden">
      {/* Background Ambience Noturno com Luz Âmbar Localizada */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0D0805] via-[#160D07] to-[#100A06] pointer-events-none" />
      <div
        className="absolute top-1/3 right-1/4 w-[500px] h-[500px] pointer-events-none rounded-full blur-[130px] opacity-60"
        style={{
          background: 'radial-gradient(circle, rgba(221,135,54,0.16) 0%, rgba(255,137,99,0.06) 45%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 pb-6 border-b border-[#FFF6E6]/10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#120B06] border border-[#FFF6E6]/15 mb-3">
              <Sparkles size={12} className="text-[#E2E580]" />
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
                Seleção Autoral
              </span>
            </div>
            <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-3xl sm:text-4xl md:text-5xl font-bold text-[#FFF6E6] tracking-wide uppercase">
              DESTAQUES DA CASA
            </h2>
          </div>

          {/* Custom Carousel Controls */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-sans tracking-widest text-[#FFF6E6]/50 mr-2">
              0{currentIndex + 1} / 0{dishes.length}
            </span>
            <button
              onClick={prev}
              aria-label="Prato anterior"
              className="w-10 h-10 rounded-sm bg-[#120B06] border border-[#FFF6E6]/20 hover:border-[#E2E580] text-[#FFF6E6] hover:text-[#E2E580] flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={next}
              aria-label="Próximo prato"
              className="w-10 h-10 rounded-sm bg-[#120B06] border border-[#FFF6E6]/20 hover:border-[#E2E580] text-[#FFF6E6] hover:text-[#E2E580] flex items-center justify-center transition-all cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Editorial Presentation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Large Dish Image Frame (Ocupa 58% da largura = entre 45% e 65%) */}
          <div className="lg:col-span-7 relative group">
            <div className="relative overflow-hidden rounded-sm border border-[#FFF6E6]/15 bg-[#120B06] shadow-2xl h-[380px] sm:h-[480px]">
              <ResponsiveImage
                key={currentDish.id}
                src={currentDish.image}
                alt={currentDish.title}
                className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.05] transition-all duration-700 animate-fadeIn"
                onError={handleImageError}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160D07] via-transparent to-transparent opacity-60" />
            </div>

            {/* Tag Badge */}
            <div className="absolute top-4 left-4 px-3 py-1 rounded bg-[#120B06]/90 backdrop-blur-md border border-[#E2E580]/40 text-[10px] font-sans tracking-widest uppercase text-[#E2E580]">
              {currentDish.tag}
            </div>
          </div>

          {/* Narrative Content */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              {currentDish.japaneseTitle && (
                <span className="font-['Shippori_Mincho',serif] text-sm text-[#E2E580]/50 block mb-1">
                  {currentDish.japaneseTitle}
                </span>
              )}
              <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-[#FFF6E6] tracking-wide mb-2">
                {currentDish.title}
              </h3>
              <p className="text-xs sm:text-sm font-sans font-medium text-[#FF8963] tracking-wide">
                {currentDish.subtitle}
              </p>
            </div>

            <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/75 leading-relaxed">
              {currentDish.description}
            </p>

            {/* Harmonization Note Box */}
            <div className="p-4 rounded-sm bg-[#120B06]/95 border border-[#FFF6E6]/10 flex items-start gap-3">
              <Wine size={18} className="text-[#FF8963] shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-sans uppercase tracking-widest text-[#FF8963] font-semibold block mb-0.5">
                  Sugestão de Harmonização
                </span>
                <p className="text-xs font-sans text-[#FFF6E6]/75 font-light">
                  {currentDish.pairing}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.2em] uppercase text-[#E2E580] hover:text-[#FFF6E6] transition-colors py-1 border-b border-[#E2E580]/40 hover:border-[#FFF6E6]"
              >
                <span>Explorar Todos os Pratos no Menu</span>
                <ChevronRight size={14} />
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
