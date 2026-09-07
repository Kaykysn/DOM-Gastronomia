import { RESTAURANT_INFO } from '../../data/restaurantData';
import { Phone, MessageCircle } from 'lucide-react';
import { InstagramIcon } from '../icons/InstagramIcon';

export const ContactSection = () => {
  return (
    <section id="contato" className="relative py-28 bg-[#0A0604] border-t border-[#FFF6E6]/10 overflow-hidden">
      <div className="absolute inset-0 washi-grain pointer-events-none opacity-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#DD8736]/6 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Header */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#120B06] border border-[#FFF6E6]/15 mb-4">
          <MessageCircle size={12} className="text-[#E2E580]" />
          <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
            Canais de Atendimento
          </span>
        </div>

        <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-4xl sm:text-5xl font-bold text-[#FFF6E6] tracking-wide uppercase mb-4">
          FALE CONOSCO
        </h2>

        <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/75 leading-relaxed max-w-lg mx-auto mb-12">
          Para reservas, informações sobre o cardápio da noite ou eventos corporativos no Parque Tamandaré, entre em contato direto pelos nossos canais oficiais.
        </p>

        {/* 3 Botões Solicitados: INSTAGRAM, LIGAR, WHATSAPP */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
          
          {/* Botão INSTAGRAM */}
          <a
            href={RESTAURANT_INFO.contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-6 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 hover:border-[#E2E580] transition-all duration-300 flex flex-col items-center justify-center gap-3 group shadow-xl hover:-translate-y-0.5"
          >
            <div className="w-12 h-12 rounded-full bg-[#160D07] border border-[#FFF6E6]/20 flex items-center justify-center text-[#FFF6E6] group-hover:text-[#E2E580] group-hover:border-[#E2E580] transition-all">
              <InstagramIcon size={20} />
            </div>
            <span className="font-sans font-bold text-xs tracking-[0.2em] uppercase text-[#FFF6E6] group-hover:text-[#E2E580] transition-colors">
              INSTAGRAM
            </span>
            <span className="text-[11px] font-sans text-[#FFF6E6]/50">
              {RESTAURANT_INFO.contact.instagram}
            </span>
          </a>

          {/* Botão LIGAR */}
          <a
            href={`tel:+${RESTAURANT_INFO.contact.phoneRaw}`}
            className="p-6 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 hover:border-[#FF8963] transition-all duration-300 flex flex-col items-center justify-center gap-3 group shadow-xl hover:-translate-y-0.5"
          >
            <div className="w-12 h-12 rounded-full bg-[#160D07] border border-[#FFF6E6]/20 flex items-center justify-center text-[#FFF6E6] group-hover:text-[#FF8963] group-hover:border-[#FF8963] transition-all">
              <Phone size={20} />
            </div>
            <span className="font-sans font-bold text-xs tracking-[0.2em] uppercase text-[#FFF6E6] group-hover:text-[#FF8963] transition-colors">
              LIGAR
            </span>
            <span className="text-[11px] font-sans text-[#FFF6E6]/50">
              {RESTAURANT_INFO.contact.phoneDisplay}
            </span>
          </a>

          {/* Botão WHATSAPP */}
          <a
            href={RESTAURANT_INFO.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-6 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 hover:border-[#E2E580] transition-all duration-300 flex flex-col items-center justify-center gap-3 group shadow-xl hover:-translate-y-0.5"
          >
            <div className="w-12 h-12 rounded-full bg-[#160D07] border border-[#FFF6E6]/20 flex items-center justify-center text-[#FFF6E6] group-hover:text-[#E2E580] group-hover:border-[#E2E580] transition-all">
              <MessageCircle size={20} />
            </div>
            <span className="font-sans font-bold text-xs tracking-[0.2em] uppercase text-[#FFF6E6] group-hover:text-[#E2E580] transition-colors">
              WHATSAPP
            </span>
            <span className="text-[11px] font-sans text-[#FFF6E6]/50">
              Atendimento Online
            </span>
          </a>

        </div>

      </div>
    </section>
  );
};
