import { ResponsiveImage } from '../common/ResponsiveImage';
import type { Product } from '../../types';
import { ArrowUpRight } from 'lucide-react';
import { handleImageError } from '../../utils/productImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard = ({ product, onSelect }: ProductCardProps) => {
  return (
    <div
      onClick={() => onSelect(product)}
      className="group relative p-6 sm:p-7 rounded-[2px] bg-[#140C07]/90 border border-[#FFF6E6]/[0.07] hover:border-[#FF8963]/40 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/70"
    >
      {/* Subtle Warm Glow on Hover */}
      <div className="absolute inset-0 rounded-[2px] bg-gradient-to-b from-transparent via-[#FF8963]/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div>
        {/* Top Meta Bar */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {product.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-sans font-semibold tracking-widest uppercase px-2 py-0.5 rounded bg-[#100A06] text-[#E2E580] border border-[#E2E580]/20"
              >
                {tag}
              </span>
            ))}
          </div>

          {product.japaneseName && (
            <span className="font-['Shippori_Mincho',serif] text-xs text-[#FFF6E6]/30 group-hover:text-[#E2E580]/70 transition-colors">
              {product.japaneseName}
            </span>
          )}
        </div>

        {/* Circular / Refined Framed Dish Image with Warm Shadow */}
        <div className="flex items-center justify-center my-5">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border border-[#FFF6E6]/15 p-1 bg-[#100A06] shadow-xl group-hover:border-[#FF8963]/50 transition-all duration-500">
            <ResponsiveImage sizes="128px"
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover rounded-full filter brightness-95 contrast-[1.05] group-hover:scale-104 group-hover:brightness-105 transition-transform duration-500"
              loading="lazy"
              onError={handleImageError}
            />
          </div>
        </div>

        {/* Dish Title in Rice */}
        <h3 className="font-['Cinzel',serif] text-base sm:text-lg font-bold text-[#FFF6E6] group-hover:text-[#FFF6E6] mb-2 text-center tracking-wide line-clamp-2">
          {product.name}
        </h3>

        {/* Description com Rice translúcido e grande legibilidade */}
        <p className="text-xs font-sans font-light text-[#FFF6E6]/65 leading-relaxed text-center mb-5 line-clamp-3">
          {product.description}
        </p>
      </div>

      {/* Card Footer: Price in Salmon Accent & Quick CTA */}
      <div className="pt-4 border-t border-[#FFF6E6]/[0.08] flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-sans tracking-wider text-[#FFF6E6]/40 block">
            Preço
          </span>
          <span className="font-sans text-xs font-medium text-[#FF8963] tracking-wider">
            {product.price}
          </span>
        </div>

        <button
          type="button"
          className="flex items-center gap-1 text-[11px] font-sans font-semibold tracking-wider uppercase text-[#FFF6E6]/75 group-hover:text-[#E2E580] transition-colors py-1 cursor-pointer"
        >
          <span>Ver Detalhes</span>
          <ArrowUpRight size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
