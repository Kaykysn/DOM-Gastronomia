import { Calendar, Utensils } from 'lucide-react';

interface MobileStickyBarProps {
  onOpenReservation: () => void;
}

export const MobileStickyBar = ({ onOpenReservation }: MobileStickyBarProps) => {
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080604]/95 backdrop-blur-md border-t border-[#FFF6E6]/15 px-4 py-2.5 shadow-2xl flex items-center gap-3">
      <a
        href="#menu"
        className="flex-1 py-2.5 rounded-sm bg-[#160D07] border border-[#FFF6E6]/20 text-[#FFF6E6] text-xs font-sans font-medium tracking-wider uppercase flex items-center justify-center gap-2 active:bg-[#1E0E01]"
      >
        <Utensils size={14} className="text-[#FF8963]" />
        <span>Ver Menu</span>
      </a>

      <button
        onClick={onOpenReservation}
        className="flex-1 py-2.5 rounded-sm bg-[#E2E580] text-[#080604] text-xs font-sans font-semibold tracking-wider uppercase flex items-center justify-center gap-2 shadow-md active:bg-[#ECEE9D]"
      >
        <Calendar size={14} className="text-[#080604]" />
        <span>Reservar</span>
      </button>
    </div>
  );
};
