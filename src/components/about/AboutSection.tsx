import { ResponsiveImage } from '../common/ResponsiveImage';
import { RESTAURANT_INFO } from '../../data/restaurantData';
import { Sparkles, MapPin, Clock, Wine, Flame } from 'lucide-react';

export const AboutSection = () => {
  const quickTags = [
    { label: 'Japonês', icon: Sparkles },
    { label: 'Contemporâneo', icon: Flame },
    { label: 'Bar & Adega', icon: Wine },
    { label: 'Pizzas & Forno', icon: Flame },
    { label: 'Alta Gastronomia', icon: Sparkles },
    { label: 'Parque Tamandaré', icon: MapPin },
  ];

  return (
    <section id="sobre" className="relative py-32 bg-[#0B0704] border-t border-[#FFF6E6]/[0.06] overflow-hidden">
      <div className="absolute inset-0 washi-grain pointer-events-none opacity-25" />

      {/* Luz Âmbar Localizada */}
      <div
        className="absolute bottom-10 left-10 w-[420px] h-[420px] pointer-events-none rounded-full blur-[130px] opacity-60"
        style={{
          background: 'radial-gradient(circle, rgba(221,135,54,0.14) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Imagem Grande de Destaque */}
          <div className="lg:col-span-6 relative group">
            <div className="relative overflow-hidden rounded-sm border border-[#FFF6E6]/15 bg-[#140C07] shadow-2xl h-[420px] sm:h-[500px]">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85"
                alt="Fachada e salão intimista do DOM Gastronomia"
                className="w-full h-full object-cover filter brightness-[0.88] contrast-[1.05] transition-transform duration-700 group-hover:scale-103"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0704] via-transparent to-transparent opacity-60" />
            </div>

            {/* Selo com Endereço Oficial */}
            <div className="absolute bottom-6 left-6 right-6 p-4 bg-[#140C07]/95 backdrop-blur-md border border-[#FFF6E6]/15 rounded-sm shadow-xl">
              <div className="flex items-center gap-2 text-xs font-sans text-[#FFF6E6]">
                <MapPin size={14} className="text-[#E2E580]" />
                <span className="font-semibold">{RESTAURANT_INFO.address.street}</span>
                <span className="text-[#FFF6E6]/60">· {RESTAURANT_INFO.address.neighborhood}</span>
              </div>
            </div>
          </div>

          {/* Conteúdo Institucional Preparado para o Texto Oficial */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#140C07] border border-[#FFF6E6]/15">
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#E2E580]">
                Sobre a Casa
              </span>
            </div>

            <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-3xl sm:text-4xl md:text-5xl font-bold text-[#FFF6E6] tracking-wide uppercase leading-tight">
              DOM GASTRONOMIA
            </h2>

            {/* Estrutura Preparada para o Texto Oficial do Estabelecimento */}
            <div className="space-y-4 text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/80 leading-relaxed">
              <p>
                Localizado no nobre bairro do Parque Tamandaré, em Campos dos Goytacazes, o DOM Gastronomia foi concebido como um ponto de encontro para os apreciadores da boa mesa, combinando a alta gastronomia contemporânea com a arte refinada do sushi bar.
              </p>
              <p>
                Com uma atmosfera noturna acolhedora, iluminação tênue e materiais naturais, a casa proporciona momentos únicos para celebrações a dois, encontros de negócios ou jantares com amigos e família.
              </p>
            </div>

            {/* Tags e Dados Rápidos Solicitados */}
            <div className="pt-4 border-t border-[#FFF6E6]/10">
              <span className="text-[10px] uppercase font-sans tracking-widest text-[#FFF6E6]/50 block mb-3">
                Pilares Gastronômicos da Casa
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {quickTags.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-3 rounded-sm bg-[#140C07]/80 border border-[#FFF6E6]/10 flex items-center gap-2 text-xs font-sans text-[#FFF6E6]/90"
                    >
                      <Icon size={14} className="text-[#E2E580]" />
                      <span className="font-medium tracking-wide">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Atendimento Noturno */}
            <div className="p-4 rounded-sm bg-[#140C07] border border-[#E2E580]/30 flex items-center justify-between text-xs font-sans">
              <div className="flex items-center gap-2 text-[#FFF6E6]">
                <Clock size={15} className="text-[#E2E580]" />
                <span>Turno Noturno de Terça a Domingo</span>
              </div>
              <span className="text-[#E2E580] font-semibold">18:30 às 00:00+</span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
