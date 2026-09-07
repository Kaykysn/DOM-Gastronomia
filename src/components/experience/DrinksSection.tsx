import { ResponsiveImage } from '../common/ResponsiveImage';
import { GlassWater, Sparkles, Wine } from 'lucide-react';

export const DrinksSection = () => {
  const signatureDrinks = [
    {
      name: 'Kyoto Smoke',
      subtitle: 'Whisky japonês, bitter de gengibre, defumação com madeira de carvalho',
      category: 'Coquetel Autoral',
    },
    {
      name: 'Tamandaré Yuzu Sour',
      subtitle: 'Gin artesanal, cítricos orientais de yuzu, xarope de wasabi sutil e clara sedosa',
      category: 'Cítrico & Refrescante',
    },
    {
      name: 'Tokyo Velvet',
      subtitle: 'Sake Junmai, licor de ameixa umeshu, infusão de flor de sabugueiro e espumante brut',
      category: 'Frutado & Elegante',
    },
  ];

  return (
    <section id="drinks" className="relative py-36 bg-[#170C06] border-t border-[#FFF6E6]/[0.06] overflow-hidden">
      {/* Background Noturno Ultradark com Luz Âmbar Lateral na Altura do Copo */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0704] via-[#170C06] to-[#0E0906] pointer-events-none" />
      
      {/* Luz Âmbar Lateral Intensa e Concentrada (Section 23) */}
      <div
        className="absolute top-1/3 right-1/4 w-[460px] h-[460px] pointer-events-none rounded-full blur-[110px] opacity-75"
        style={{
          background: 'radial-gradient(circle, rgba(221,135,54,0.22) 0%, rgba(255,137,99,0.08) 50%, transparent 70%)',
        }}
      />
      
      {/* Pequenos Pontos Sutis de Luz (Velas & Cristais) */}
      <div className="absolute top-1/2 left-1/6 w-2 h-2 rounded-full bg-[#E2E580]/40 blur-sm pointer-events-none" />
      <div className="absolute top-1/4 right-1/3 w-1.5 h-1.5 rounded-full bg-[#FF8963]/50 blur-xs pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Coluna Editorial Textual */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#100A06] border border-[#FFF6E6]/15">
              <Sparkles size={12} className="text-[#E2E580]" />
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#E2E580]">
                Coquetelaria & Bar Noturno
              </span>
            </div>

            <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-3xl sm:text-5xl font-bold text-[#FFF6E6] tracking-tight uppercase leading-[1.1]">
              A ALQUIMIA DO <span className="text-[#E2E580]">BAR</span>
            </h2>

            <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/75 leading-relaxed max-w-xl">
              Entre a precisão dos sakes importados e as criações autorais da coquetelaria noturna, cada drink é concebido com destilados nobres, gelo translúcido esculpido à mão e infusões aromáticas orientais.
            </p>

            {/* Lista Editorial de Criações do Bar */}
            <div className="space-y-4 pt-4 border-t border-[#FFF6E6]/10">
              {signatureDrinks.map((drink) => (
                <div
                  key={drink.name}
                  className="p-4 rounded-[2px] bg-[#120B06]/85 border border-[#FFF6E6]/[0.08] hover:border-[#FF8963]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-['Cinzel',serif] text-sm font-bold text-[#FFF6E6] tracking-wide">
                      {drink.name}
                    </h3>
                    <span className="text-[9px] font-sans uppercase tracking-widest text-[#E2E580]">
                      {drink.category}
                    </span>
                  </div>
                  <p className="text-xs font-sans font-light text-[#FFF6E6]/60">
                    {drink.subtitle}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-6 pt-2 text-xs font-sans text-[#FFF6E6]/60">
              <div className="flex items-center gap-2">
                <Wine size={15} className="text-[#FF8963]" />
                <span>Carta de Vinhos Selecionada</span>
              </div>
              <div className="flex items-center gap-2">
                <GlassWater size={15} className="text-[#E2E580]" />
                <span>Destilados & Sakes Nobres</span>
              </div>
            </div>
          </div>

          {/* Fotografia Ultradark: Copo Iluminado por Luz Âmbar Lateral */}
          <div className="lg:col-span-6 relative group">
            <div className="relative h-[480px] sm:h-[580px] rounded-[2px] overflow-hidden border border-[#FFF6E6]/15 bg-[#100A06] shadow-2xl">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=85"
                alt="Coquetel autoral em copo de cristal iluminado por luz âmbar lateral"
                className="w-full h-full object-cover filter brightness-[0.82] contrast-[1.18] transition-transform duration-700 group-hover:scale-103"
                loading="lazy"
              />
              {/* Sombra Profunda e Vinheta Escura Noturna */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#170C06] via-[#170C06]/20 to-transparent opacity-85" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#170C06]/90 via-transparent to-[#170C06]/70" />

              {/* Inscrição Japonesa Elegante */}
              <div className="absolute top-6 right-6 select-none pointer-events-none opacity-30">
                <span
                  className="font-['Shippori_Mincho',serif] text-3xl tracking-[0.4em] text-[#FFF6E6]"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  美酒佳肴
                </span>
              </div>

              {/* Cartão de Destaque Flutuante */}
              <div className="absolute bottom-6 left-6 right-6 p-5 bg-[#120B06]/95 backdrop-blur-md border border-[#FFF6E6]/15 rounded-[2px] shadow-2xl">
                <span className="text-[10px] font-sans uppercase tracking-widest text-[#E2E580] font-semibold block mb-1">
                  Coquetelaria Autoral Noturna
                </span>
                <p className="text-xs font-sans text-[#FFF6E6]/80 font-light leading-relaxed">
                  Iluminação indireta e acústica pensada para degustar clássicos reinventados e sakes premium a qualquer hora da noite.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
