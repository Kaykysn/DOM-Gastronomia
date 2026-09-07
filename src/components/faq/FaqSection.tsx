import { useState } from 'react';
import { FAQ_ITEMS } from '../../data/faqData';
import { HelpCircle, MessageCircle } from 'lucide-react';
import { RESTAURANT_INFO } from '../../data/restaurantData';

export const FaqSection = () => {
  const [openId, setOpenId] = useState<string | null>('faq-1');

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="relative py-32 bg-[#100A06] border-t border-[#FFF6E6]/10 overflow-hidden">
      <div className="absolute inset-0 washi-grain pointer-events-none opacity-20" />
      <div className="absolute top-1/3 left-10 w-96 h-96 bg-[#DD8736]/8 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#160D07] border border-[#FFF6E6]/15 mb-4">
            <HelpCircle size={12} className="text-[#E2E580]" />
            <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
              Dúvidas Frequentes
            </span>
          </div>

          <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-4xl sm:text-5xl font-bold text-[#FFF6E6] tracking-wide uppercase mb-4">
            PERGUNTAS & RESPOSTAS
          </h2>

          <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/70 leading-relaxed">
            Informações confirmadas sobre reservas, horários, localização e comodidades do restaurante.
          </p>
        </div>

        {/* Editorial Hairline Accordion List */}
        <div className="divide-y divide-[#FFF6E6]/10 border-y border-[#FFF6E6]/10">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;

            return (
              <div
                key={item.id}
                className="transition-colors duration-200"
              >
                <button
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  className="w-full py-6 text-left flex items-center justify-between gap-6 cursor-pointer group"
                >
                  <span className="font-['Cinzel',serif] text-base sm:text-lg font-medium text-[#FFF6E6] group-hover:text-[#E2E580] transition-colors tracking-wide">
                    {item.question}
                  </span>

                  <span className="w-8 h-8 rounded-full border border-[#FFF6E6]/15 flex items-center justify-center shrink-0 text-[#E2E580] group-hover:border-[#E2E580] transition-colors">
                    {isOpen ? (
                      <span className="text-lg leading-none font-light">−</span>
                    ) : (
                      <span className="text-lg leading-none font-light">+</span>
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="pb-6 pr-8 text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/75 leading-relaxed animate-fadeIn">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Prompt */}
        <div className="mt-14 text-center">
          <p className="text-xs font-sans text-[#FFF6E6]/60 mb-3">
            Ainda possui alguma dúvida sobre o cardápio ou evento privado?
          </p>
          <a
            href={RESTAURANT_INFO.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-sans font-semibold tracking-widest uppercase text-[#E2E580] hover:text-[#FFF6E6] transition-colors"
          >
            <MessageCircle size={14} />
            <span>Falar com Concierge pelo WhatsApp</span>
          </a>
        </div>

      </div>
    </section>
  );
};
