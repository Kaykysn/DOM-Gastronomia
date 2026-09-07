import { ResponsiveImage } from '../common/ResponsiveImage';
import { RESTAURANT_INFO } from '../../data/restaurantData';
import { MapPin, Phone, Clock, ExternalLink, Compass, Navigation, Car } from 'lucide-react';

export const LocationSection = () => {
  return (
    <section id="localizacao" className="relative py-32 bg-[#080604] border-t border-[#FFF6E6]/10 overflow-hidden">
      <div className="absolute inset-0 washi-grain pointer-events-none opacity-20" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#DD8736]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#120B06] border border-[#FFF6E6]/15 mb-4">
            <MapPin size={12} className="text-[#FF8963]" />
            <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#FFF6E6]/90">
              Campos dos Goytacazes
            </span>
          </div>

          <h2 className="font-['Cinzel_Decorative','Cinzel',serif] text-4xl sm:text-5xl font-bold text-[#FFF6E6] tracking-wide uppercase mb-4">
            ONDE ESTAMOS
          </h2>

          <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/70 leading-relaxed max-w-xl mx-auto">
            Uma localização nobre e de fácil acesso no Parque Tamandaré, proporcionando tranquilidade para seu momento gastronômico.
          </p>
        </div>

        {/* Grid de Informações Elegantes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Cartão Oficial Completo (Endereço, Telefone, Horário, Rota) */}
          <div className="lg:col-span-6 p-8 sm:p-10 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 shadow-2xl flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-sm bg-[#160D07] text-[#E2E580] border border-[#FFF6E6]/10 shrink-0">
                  <MapPin size={22} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-sans tracking-widest text-[#FFF6E6]/50 block mb-1">
                    Endereço Oficial
                  </span>
                  <h3 className="font-['Cinzel',serif] text-lg font-bold text-[#FFF6E6] mb-1">
                    {RESTAURANT_INFO.address.street}
                  </h3>
                  <p className="text-xs font-sans text-[#FFF6E6]/80">
                    {RESTAURANT_INFO.address.neighborhood} · {RESTAURANT_INFO.address.city} - {RESTAURANT_INFO.address.state}
                  </p>
                  <p className="text-[11px] font-sans text-[#FFF6E6]/50 mt-0.5">
                    CEP: {RESTAURANT_INFO.address.cep}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-[#FFF6E6]/10">
                <div className="p-3 rounded-sm bg-[#160D07] text-[#FF8963] border border-[#FFF6E6]/10 shrink-0">
                  <Phone size={22} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-sans tracking-widest text-[#FFF6E6]/50 block mb-1">
                    Atendimento & Reservas
                  </span>
                  <a
                    href={RESTAURANT_INFO.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-sans font-semibold text-[#FFF6E6] hover:text-[#E2E580] transition-colors"
                  >
                    {RESTAURANT_INFO.contact.phoneDisplay}
                  </a>
                  <span className="text-[11px] font-sans text-[#FFF6E6]/50 block mt-0.5">
                    WhatsApp e chamadas no turno de funcionamento
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-[#FFF6E6]/10">
                <div className="p-3 rounded-sm bg-[#160D07] text-[#E2E580] border border-[#FFF6E6]/10 shrink-0">
                  <Clock size={22} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-sans tracking-widest text-[#FFF6E6]/50 block mb-1">
                    Horário Noturno
                  </span>
                  <p className="text-xs sm:text-sm font-sans text-[#FFF6E6]/90 font-medium">
                    Terça a Domingo: a partir das 18:30
                  </p>
                  <span className="text-[11px] font-sans text-[#FFF6E6]/50 block mt-0.5">
                    Segunda-feira: Fechado para descanso da equipe
                  </span>
                </div>
              </div>
            </div>

            {/* Botão de Rota Direto: ABRIR NO GOOGLE MAPS */}
            <div className="pt-8">
              <a
                href={RESTAURANT_INFO.links.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-[0.25em] uppercase transition-all flex items-center justify-center gap-2.5 shadow-lg"
              >
                <Compass size={16} />
                <span>ABRIR NO GOOGLE MAPS</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Cartão Visual Leve com Opções de Rota (Waze, Uber) */}
          <div className="lg:col-span-6 rounded-sm border border-[#FFF6E6]/15 bg-[#120B06] overflow-hidden shadow-2xl flex flex-col">
            <div className="relative h-64 sm:h-72 w-full overflow-hidden">
              <ResponsiveImage
                src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1000&q=85"
                alt="Mapa estilizado do Parque Tamandaré"
                className="w-full h-full object-cover filter brightness-[0.45] contrast-[1.1]"
                loading="lazy"
              />
              
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full bg-[#E2E580]/20 animate-ping absolute -top-2" />
                  <div className="w-10 h-10 rounded-full bg-[#120B06] border-2 border-[#E2E580] flex items-center justify-center shadow-2xl z-10">
                    <span className="font-['Cinzel'] text-xs font-bold text-[#E2E580]">DOM</span>
                  </div>
                  <div className="mt-3 px-3 py-1 rounded-sm bg-[#160D07]/95 border border-[#FFF6E6]/20 backdrop-blur-md shadow-lg text-center">
                    <span className="font-['Cinzel',serif] text-xs font-semibold text-[#FFF6E6] block">
                      DOM Gastronomia
                    </span>
                    <span className="text-[10px] text-[#FFF6E6]/70 font-sans">
                      Rua Mariano de Brito, 98
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#120B06] border-t border-[#FFF6E6]/10 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-sans tracking-widest text-[#E2E580] block mb-1 font-semibold">
                  Navegação Rápida
                </span>
                <p className="text-xs font-sans text-[#FFF6E6]/70 leading-relaxed">
                  Escolha o seu aplicativo de mobilidade preferido para traçar a rota com um único clique.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <a
                  href={RESTAURANT_INFO.links.waze}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-sm bg-[#160D07] hover:bg-[#1E0E01] border border-[#FFF6E6]/15 hover:border-[#E2E580] text-[#FFF6E6] text-center text-xs font-sans tracking-wider uppercase transition-all flex items-center justify-center gap-2"
                >
                  <Navigation size={14} className="text-[#E2E580]" />
                  <span>Traçar no Waze</span>
                </a>

                <a
                  href={RESTAURANT_INFO.links.uber}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-sm bg-[#160D07] hover:bg-[#1E0E01] border border-[#FFF6E6]/15 hover:border-[#E2E580] text-[#FFF6E6] text-center text-xs font-sans tracking-wider uppercase transition-all flex items-center justify-center gap-2"
                >
                  <Car size={14} className="text-[#E2E580]" />
                  <span>Chamar Uber</span>
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
