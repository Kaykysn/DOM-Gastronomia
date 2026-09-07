import { WEEKLY_SCHEDULE, getLiveRestaurantStatus } from '../../data/restaurantData';
import { Clock, Moon } from 'lucide-react';

export const HoursSection = () => {
  const status = getLiveRestaurantStatus();
  const now = new Date();
  const currentDayIndex = now.getDay(); // 0 = Dom, 1 = Seg...
  const todayIdx = currentDayIndex === 0 ? 6 : currentDayIndex - 1;

  return (
    <section id="horarios" className="relative py-28 bg-[#0C0704] border-t border-[#FFF6E6]/10">
      <div className="absolute inset-0 washi-grain pointer-events-none opacity-20" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#120B06] border border-[#FFF6E6]/15 mb-4">
            <Clock size={12} className="text-[#E2E580]" />
            <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
              Operação Noturna
            </span>
          </div>

          <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-3xl sm:text-4xl font-bold text-[#FFF6E6] tracking-wide uppercase mb-3">
            HORÁRIO DE FUNCIONAMENTO
          </h2>

          <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/70 leading-relaxed">
            Nossa cozinha opera com hora marcada para manter o rigor no frescor de cada peça.
          </p>
        </div>

        {/* Live Status Real-time Card (Calculated with local time) */}
        <div className="mb-8 p-6 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-full bg-[#160D07] border border-[#FFF6E6]/20 flex items-center justify-center text-[#E2E580] shrink-0">
              <Moon size={22} />
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    status.isOpenNow ? 'bg-[#E2E580] animate-pulse-glow' : 'bg-[#FF8963]'
                  }`}
                />
                <span className="font-sans text-sm font-bold uppercase tracking-wider text-[#FFF6E6]">
                  {status.isOpenNow ? 'ABERTO AGORA' : status.statusText}
                </span>
              </div>
              <p className="text-xs font-sans text-[#FFF6E6]/65">
                {status.subText}
              </p>
            </div>
          </div>

          <div className="px-5 py-2.5 rounded-sm bg-[#160D07] border border-[#E2E580]/30 text-center">
            <span className="block text-[10px] uppercase tracking-widest text-[#FFF6E6]/50">
              Turno Especial
            </span>
            <span className="text-xs font-semibold text-[#E2E580] font-sans">
              Sex & Sáb até às 01:00
            </span>
          </div>
        </div>

        {/* Tabela de Horários Oficiais */}
        <div className="rounded-sm bg-[#120B06]/80 border border-[#FFF6E6]/10 overflow-hidden divide-y divide-[#FFF6E6]/5 shadow-xl">
          {WEEKLY_SCHEDULE.map((item, idx) => {
            const isToday = idx === todayIdx;

            return (
              <div
                key={item.day}
                className={`p-4 sm:p-5 flex items-center justify-between transition-colors ${
                  isToday
                    ? 'bg-[#180E08] border-l-4 border-l-[#E2E580]'
                    : 'hover:bg-[#160D07]/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-['Cinzel',serif] text-sm sm:text-base font-semibold ${
                      isToday ? 'text-[#FFF6E6]' : 'text-[#FFF6E6]/80'
                    }`}
                  >
                    {item.day}
                  </span>

                  {isToday && (
                    <span className="text-[9px] uppercase font-sans font-bold tracking-widest px-2 py-0.5 rounded bg-[#E2E580] text-[#080604]">
                      Hoje
                    </span>
                  )}
                </div>

                <div className="text-right">
                  {item.isOpen ? (
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-xs sm:text-sm font-medium text-[#FFF6E6]">
                        {item.openTime} – {item.closeTime}
                      </span>
                      {item.closeTime === '01:00' && (
                        <span className="hidden sm:inline-block text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#160D07] text-[#E2E580] border border-[#E2E580]/30 font-sans">
                          Madrugada
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs sm:text-sm font-sans text-[#FF8963] font-light italic">
                      FECHADO
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
