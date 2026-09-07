import { RESTAURANT_INFO } from '../data/restaurantData';
import { MessageCircle } from 'lucide-react';

export const ConciergeFloating = () => {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <a
        href={RESTAURANT_INFO.contact.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Atendimento Concierge DOM no WhatsApp"
        className="group relative flex items-center gap-3 p-3.5 sm:px-5 sm:py-3 rounded-full bg-[#120B06] border border-[#E2E580]/40 text-[#FFF6E6] shadow-2xl hover:border-[#E2E580] hover:bg-[#160D07] transition-all duration-300 hover:scale-105"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E2E580] opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E2E580]" />
        </span>

        <MessageCircle size={18} className="text-[#E2E580] group-hover:rotate-6 transition-transform" />

        <span className="hidden sm:inline-block font-sans text-xs font-semibold tracking-wider text-[#FFF6E6]">
          Concierge DOM
        </span>
      </a>
    </div>
  );
};
