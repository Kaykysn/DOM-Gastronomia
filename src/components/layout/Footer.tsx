import { RESTAURANT_INFO } from '../../data/restaurantData';
import { JapanesePattern } from '../common/JapanesePattern';
import { InstagramIcon } from '../icons/InstagramIcon';
import { Phone, MapPin, Calendar, ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FooterProps {
  onOpenReservation: () => void;
}

export const Footer = ({ onOpenReservation }: FooterProps) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#050302] border-t border-[#FFF6E6]/10 pt-20 pb-12 overflow-hidden text-[#FFF6E6]">
      {/* Detalhe Gráfico Inspirado em Padrão Geométrico Japonês (Seigaiha) */}
      <div className="mb-12">
        <JapanesePattern className="opacity-15" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Grid Principal */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-[#FFF6E6]/10">
          
          {/* Marca DOM & Filosofia */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-[#120B06] border border-[#E2E580]/40 flex items-center justify-center">
                <span className="font-['Cinzel'] text-xl font-bold text-[#FFF6E6]">D</span>
              </div>
              <div className="flex flex-col">
                <span className="font-['Cinzel_Decorative','Cinzel',serif] text-2xl font-bold tracking-[0.2em] text-[#FFF6E6]">
                  DOM
                </span>
                <span className="text-[9px] tracking-[0.3em] uppercase text-[#FFF6E6]/50 font-sans">
                  Gastronomia
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm font-sans font-light text-[#FFF6E6]/70 leading-relaxed max-w-sm">
              Japão Contemporâneo, cortes nobres e atmosfera noturna no Parque Tamandaré. A harmonia entre a precisão oriental e o requinte da gastronomia.
            </p>

            <div className="pt-2">
              <button
                onClick={onOpenReservation}
                className="px-6 py-3 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-[0.2em] uppercase transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Calendar size={14} />
                <span>RESERVE SUA MESA</span>
              </button>
            </div>
          </div>

          {/* Navegação Rápida */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-['Cinzel',serif] text-xs font-semibold uppercase tracking-[0.25em] text-[#E2E580]">
              Menu Rápido
            </h4>
            <ul className="space-y-2 text-xs font-sans text-[#FFF6E6]/70">
              <li><a href="#inicio" className="hover:text-[#FFF6E6] transition-colors">Início</a></li>
              <li><a href="#experiencia" className="hover:text-[#FFF6E6] transition-colors">A Experiência</a></li>
              <li><a href="#destaques" className="hover:text-[#FFF6E6] transition-colors">Destaques</a></li>
              <li><a href="#menu" className="hover:text-[#FFF6E6] transition-colors">Nosso Menu</a></li>
              <li><a href="#sobre" className="hover:text-[#FFF6E6] transition-colors">Sobre Nós</a></li>
              <li><a href="#drinks" className="hover:text-[#FFF6E6] transition-colors">Coquetelaria</a></li>
              <li><a href="#reservas" className="hover:text-[#FFF6E6] transition-colors">Reservas</a></li>
              <li><a href="#localizacao" className="hover:text-[#FFF6E6] transition-colors">Localização</a></li>
              <li><a href="#faq" className="hover:text-[#FFF6E6] transition-colors">Dúvidas</a></li>
            </ul>
          </div>

          {/* Horários Oficiais */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-['Cinzel',serif] text-xs font-semibold uppercase tracking-[0.25em] text-[#E2E580]">
              Horários
            </h4>
            <div className="text-xs font-sans text-[#FFF6E6]/70 space-y-1.5 leading-relaxed">
              <p className="text-[#FF8963]">Segunda: Fechado</p>
              <p>Terça a Quinta: 18:30 às 00:00</p>
              <p className="text-[#E2E580]">Sexta e Sábado: 18:30 às 01:00</p>
              <p>Domingo: 18:30 às 00:00</p>
              <span className="block text-[11px] text-[#FFF6E6]/40 pt-2">
                * Turno noturno com atendimento sob reserva.
              </span>
            </div>
          </div>

          {/* Endereço & Contato Oficial */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-['Cinzel',serif] text-xs font-semibold uppercase tracking-[0.25em] text-[#E2E580]">
              Informações Oficiais
            </h4>
            
            <div className="text-xs font-sans text-[#FFF6E6]/70 space-y-2.5">
              <p className="flex items-start gap-2">
                <MapPin size={14} className="text-[#E2E580] mt-0.5 shrink-0" />
                <span>
                  {RESTAURANT_INFO.address.street}<br />
                  {RESTAURANT_INFO.address.neighborhood}<br />
                  Campos dos Goytacazes - {RESTAURANT_INFO.address.state} · CEP {RESTAURANT_INFO.address.cep}
                </span>
              </p>

              <p className="flex items-center gap-2">
                <Phone size={14} className="text-[#E2E580] shrink-0" />
                <a
                  href={RESTAURANT_INFO.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFF6E6]"
                >
                  {RESTAURANT_INFO.contact.phoneDisplay}
                </a>
              </p>

              <p className="flex items-center gap-2">
                <InstagramIcon size={14} className="text-[#E2E580] shrink-0" />
                <a
                  href={RESTAURANT_INFO.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFF6E6]"
                >
                  {RESTAURANT_INFO.contact.instagram}
                </a>
              </p>
            </div>
          </div>

        </div>

        {/* Rodapé Inferior */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-sans text-[#FFF6E6]/45">
          <div>
            © {new Date().getFullYear()} DOM GASTRONOMIA. Todos os direitos reservados.
          </div>

          <div className="flex items-center gap-6">
            <Link to="/privacidade" className="tracking-wider hover:text-[#E2E580] transition-colors underline underline-offset-2">
              Política de Privacidade
            </Link>
            <span className="tracking-wider">
              Parque Tamandaré · Campos dos Goytacazes - RJ
            </span>

            <button
              onClick={scrollToTop}
              className="p-2 rounded-full bg-[#120B06] hover:bg-[#160D07] border border-[#FFF6E6]/10 text-[#FFF6E6]/70 hover:text-[#E2E580] transition-colors cursor-pointer"
              title="Voltar ao topo"
            >
              <ArrowUp size={14} />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
