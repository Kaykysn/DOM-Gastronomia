import { ResponsiveImage } from '../common/ResponsiveImage';
export const GastronomicImpact = () => {
  return (
    <section className="relative py-36 bg-[#0E0905] border-t border-[#FFF6E6]/10 overflow-hidden">
      <div className="absolute inset-0 washi-grain pointer-events-none opacity-20" />
      
      {/* Luz Difusa Âmbar */}
      <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-[#DD8736]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Composição Editorial: Frase Monumental com Tipografia Korosu / Cinzel */}
        <div className="mb-20">
          <span className="text-[10px] font-sans uppercase tracking-[0.4em] text-[#E2E580] block mb-3 font-semibold">
            Rigor & Sensações
          </span>
          <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FFF6E6] tracking-tight uppercase leading-[1.1] max-w-4xl">
            “DA PRECISÃO MILENAR AO FOGO CONTEMPORÂNEO.”
          </h2>
        </div>

        {/* Grade Editorial com Cortes Grandes Ultrapassando o Alinhamento Padrão */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Fotografia Principal em Grande Escala */}
          <div className="lg:col-span-8 group relative">
            <div className="relative h-[440px] sm:h-[580px] rounded-sm overflow-hidden border border-[#FFF6E6]/15 bg-[#120B06] shadow-2xl">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1600&q=85"
                alt="Alta gastronomia no DOM"
                className="w-full h-full object-cover filter brightness-[0.85] contrast-[1.1] transition-transform duration-700 group-hover:scale-103"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0905] via-transparent to-transparent opacity-75" />

              {/* Inscrição Japonesa sobreposta à imagem */}
              <div className="absolute top-8 right-8 select-none pointer-events-none opacity-30">
                <span
                  className="font-['Shippori_Mincho',serif] text-4xl tracking-[0.4em] text-[#FFF6E6]"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  職人の魂
                </span>
              </div>

              {/* Informação Flutuante no Rodapé da Imagem */}
              <div className="absolute bottom-8 left-8 right-8 p-6 bg-[#120B06]/95 backdrop-blur-md border border-[#FFF6E6]/15 rounded-sm max-w-md shadow-2xl">
                <span className="text-[10px] font-sans text-[#E2E580] tracking-widest uppercase block mb-1">
                  Maturação & Ponto
                </span>
                <h3 className="font-['Cinzel',serif] text-sm sm:text-base font-bold text-[#FFF6E6] uppercase tracking-wider">
                  Harmonia Entre Pureza e Gordura
                </h3>
                <p className="text-xs font-sans text-[#FFF6E6]/70 mt-1.5 font-light leading-relaxed">
                  Os cortes crus atingem o ápice do sabor quando manuseados na temperatura ideal da faca e finalizados com flor de sal e azeites nobres.
                </p>
              </div>
            </div>
          </div>

          {/* Coluna Lateral de Fotos Menores com Deslocamento Vertical */}
          <div className="lg:col-span-4 space-y-8 lg:-mt-12">
            <div className="relative h-[260px] rounded-sm overflow-hidden border border-[#FFF6E6]/15 bg-[#120B06] group shadow-xl">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85"
                alt="Brasa e cortes nobres"
                className="w-full h-full object-cover filter brightness-[0.85] group-hover:scale-104 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0905] to-transparent opacity-85 flex items-end p-5">
                <div>
                  <span className="text-[10px] font-sans uppercase tracking-widest text-[#FF8963] font-semibold block">
                    Cozinha Quente
                  </span>
                  <p className="font-['Cinzel',serif] text-xs font-semibold text-[#FFF6E6] uppercase tracking-wider">
                    Grelhados Nobres & Robatas
                  </p>
                </div>
              </div>
            </div>

            <div className="relative h-[260px] rounded-sm overflow-hidden border border-[#FFF6E6]/15 bg-[#120B06] group shadow-xl">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=85"
                alt="Coquetelaria autoral"
                className="w-full h-full object-cover filter brightness-[0.85] group-hover:scale-104 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0905] to-transparent opacity-85 flex items-end p-5">
                <div>
                  <span className="text-[10px] font-sans uppercase tracking-widest text-[#E2E580] font-semibold block">
                    Mixologia & Adega
                  </span>
                  <p className="font-['Cinzel',serif] text-xs font-semibold text-[#FFF6E6] uppercase tracking-wider">
                    Saquês & Rótulos Importados
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
