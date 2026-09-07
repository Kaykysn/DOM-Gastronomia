import { ResponsiveImage } from '../common/ResponsiveImage';
export const ExperienceDom = () => {
  return (
    <section id="experiencia" className="relative py-36 bg-[#0D0805] overflow-hidden border-t border-[#FFF6E6]/[0.06]">
      {/* Luz Âmbar Localizada Atrás da Imagem (Section 20 Directive) */}
      <div
        className="absolute top-1/4 left-1/3 w-[600px] h-[600px] pointer-events-none rounded-full blur-[140px] opacity-70"
        style={{
          background: 'radial-gradient(circle, rgba(221,135,54,0.18) 0%, rgba(255,137,99,0.08) 45%, transparent 70%)',
        }}
      />

      {/* Faixa Tipográfica Japonesa Vertical Transpassando Seções */}
      <div className="absolute right-4 sm:right-8 top-16 select-none pointer-events-none opacity-20 hidden md:block">
        <span
          className="font-['Shippori_Mincho',serif] text-5xl tracking-[0.5em] text-[#E2E580]"
          style={{ writingMode: 'vertical-rl' }}
        >
          伝統と現代
        </span>
      </div>

      {/* Linha Arquitetônica Divisória de Luz Inspirada em Ripados de Madeira */}
      <div className="absolute left-8 lg:left-16 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#E2E580]/15 to-transparent pointer-events-none hidden sm:block" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Composição Editorial Assimétrica: Cabeçalho com Tipografia de Revista */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20 items-end">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#140C07] border border-[#FFF6E6]/15 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E2E580]" />
              <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
                Experiência Autoral · Campos dos Goytacazes
              </span>
            </div>

            <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-4xl sm:text-6xl lg:text-7xl font-bold text-[#FFF6E6] tracking-tight uppercase leading-[1.05]">
              A EXPERIÊNCIA <span className="text-[#E2E580]">DOM</span>
            </h2>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/75 leading-relaxed max-w-sm ml-auto">
              A alta gastronomia noturna onde a precisão oriental encontra a intimidade da luz âmbar e da madeira escura.
            </p>
          </div>
        </div>

        {/* Bloco de Imagens com Elementos Ultrapassando o Container (Bleed Editorial) */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          
          {/* Imagem Maior com Sangria Lateral */}
          <div className="lg:col-span-8 lg:-mr-12 z-10 group">
            <div className="relative overflow-hidden rounded-[2px] border border-[#FFF6E6]/15 bg-[#140C07] shadow-2xl h-[440px] sm:h-[560px]">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=85"
                alt="Alta precisão gastronômica no DOM"
                className="w-full h-full object-cover filter brightness-[0.88] contrast-[1.08] transition-transform duration-700 group-hover:scale-103"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0805] via-transparent to-transparent opacity-60" />
            </div>

            {/* Legenda Flutuante em Acento Escultural */}
            <div className="absolute -bottom-5 left-6 sm:left-10 p-5 bg-[#140C07]/95 backdrop-blur-md border border-[#FFF6E6]/15 rounded-[2px] shadow-2xl max-w-xs">
              <span className="font-['Cinzel',serif] text-xs font-bold text-[#FFF6E6] uppercase tracking-wider block">
                Cortes Feitos na Hora
              </span>
              <span className="text-[10px] font-sans text-[#E2E580] tracking-widest uppercase block mt-1">
                Zero Atalhos · Rigor Milenar
              </span>
            </div>
          </div>

          {/* Imagem Menor Sobreposta Criando Profundidade Tridimensional */}
          <div className="lg:col-span-5 lg:-ml-6 z-20 mt-8 lg:mt-24 space-y-6">
            <div className="relative overflow-hidden rounded-[2px] border-2 border-[#0D0805] bg-[#140C07] shadow-2xl group">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=85"
                alt="Ambiente noturno com madeira escura e lanternas"
                className="w-full h-[280px] sm:h-[340px] object-cover filter brightness-[0.82] transition-transform duration-700 group-hover:scale-104"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-[#0D0805]/40 flex items-center justify-center p-6 text-center">
                <span className="font-['Cinzel',serif] text-xs tracking-[0.35em] uppercase text-[#FFF6E6] border-y border-[#E2E580]/40 py-2">
                  Luz Âmbar & Acústica Silenciosa
                </span>
              </div>
            </div>

            {/* Cartão de Filosofia com Kanji Autêntico */}
            <div className="p-7 rounded-[2px] bg-[#140C07]/90 border border-[#FFF6E6]/10 relative shadow-xl backdrop-blur-sm">
              <span className="font-['Shippori_Mincho',serif] text-4xl text-[#E2E580]/15 absolute top-3 right-4 select-none">
                一期一会
              </span>
              <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-[#E2E580] block mb-2 font-semibold">
                Ichi-go Ichi-e · Encontro Único
              </span>
              <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/75 leading-relaxed">
                Cada serviço noturno no Parque Tamandaré é irrepetível. Desde o corte cirúrgico do salmão e atum até a dosagem equilibrada do ponzu artesanal, tudo é desenhado para sua pausa ser memorável.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
