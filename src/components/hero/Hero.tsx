import { JapaneseAtmosphere } from '../effects/JapaneseAtmosphere';
import { Calendar, Utensils, ChevronDown } from 'lucide-react';

interface HeroProps {
  onOpenReservation: () => void;
}

export const Hero = ({ onOpenReservation }: HeroProps) => {
  return (
    <section
      id="inicio"
      className="relative min-h-screen lg:min-h-[105vh] flex items-center justify-center overflow-hidden bg-[#070503] px-4 sm:px-6 lg:px-8 pt-20 pb-16"
    >
      {/* Background Noturno Sofisticado: Fotografia com Iluminação Quente, Gradientes Noturnos e Parallax */}
      <JapaneseAtmosphere
        intensity={1}
        parallaxStrength={0.8}
        fogIntensity={0.5}
        enableMouse={true}
      />

      {/* Conteúdo Hero com Alto Espaço Negativo e Tipografia Escultural */}
      <div className="relative z-20 max-w-5xl mx-auto w-full text-center flex flex-col items-center justify-center">
        
        {/* Subtle Japanese Minimalist Inscription */}
        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#120B06]/85 border border-[#FFF6E6]/15 backdrop-blur-md mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E2E580]" />
          <span className="font-sans text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[#FFF6E6]/90">
            Japão Contemporâneo · Parque Tamandaré
          </span>
        </div>

        {/* LOGO DOM em Tipografia Escultural Korosu */}
        <div className="relative mb-6">
          <h1 className="font-['Cinzel_Decorative','Cinzel',serif] text-6xl sm:text-8xl md:text-9xl lg:text-[11rem] xl:text-[12rem] font-black tracking-[0.10em] sm:tracking-[0.14em] text-[#FFF6E6] leading-none select-none uppercase drop-shadow-[0_10px_40px_rgba(0,0,0,0.95)]">
            DOM
          </h1>
          
          <div className="flex items-center justify-center gap-4 mt-3">
            <div className="h-[1px] w-12 sm:w-24 bg-gradient-to-r from-transparent to-[#E2E580]" />
            <h2 className="font-sans text-xs sm:text-sm md:text-base tracking-[0.45em] uppercase text-[#FFF6E6] font-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              GASTRONOMIA
            </h2>
            <div className="h-[1px] w-12 sm:w-24 bg-gradient-to-l from-transparent to-[#E2E580]" />
          </div>
        </div>

        {/* Frase Institucional Exata Solicitada */}
        <p className="max-w-xl mx-auto text-sm sm:text-base md:text-lg text-[#FFF6E6]/95 font-sans font-light leading-relaxed tracking-wide mb-12 drop-shadow-[0_2px_15px_rgba(0,0,0,0.9)]">
          Uma experiência gastronômica para despertar os sentidos.
        </p>

        {/* CTAs Principais */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto mb-16">
          <a
            href="#menu"
            className="w-full sm:w-auto px-8 py-4 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-[0.25em] uppercase transition-all duration-300 shadow-xl hover:shadow-[#E2E580]/25 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Utensils size={15} />
            <span>CONHEÇA O MENU</span>
          </a>

          <button
            onClick={onOpenReservation}
            className="w-full sm:w-auto px-8 py-4 rounded-sm bg-[#120B06]/85 hover:bg-[#1E0E01] border border-[#FFF6E6]/25 hover:border-[#FF8963] text-[#FFF6E6] hover:text-[#FF8963] font-sans font-medium text-xs tracking-[0.25em] uppercase transition-all duration-300 backdrop-blur-sm flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Calendar size={15} />
            <span>RESERVE SUA MESA</span>
          </button>
        </div>

        {/* Indicador Scroll To Explore */}
        <div className="flex flex-col items-center gap-2 text-[#FFF6E6]/50 hover:text-[#E2E580] transition-colors">
          <a
            href="#experiencia"
            className="flex flex-col items-center gap-1.5 text-[10px] tracking-[0.3em] uppercase font-sans group"
          >
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown size={16} className="animate-bounce" />
          </a>
        </div>

      </div>
    </section>
  );
};
