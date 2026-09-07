import { useState, useEffect } from 'react';
import { getLiveRestaurantStatus, RESTAURANT_INFO } from '../../data/restaurantData';
import { Menu, X, Calendar, ArrowUpRight } from 'lucide-react';
import { InstagramIcon } from '../icons/InstagramIcon';

interface NavbarProps {
  onOpenReservation: () => void;
}

export const Navbar = ({ onOpenReservation }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const status = getLiveRestaurantStatus();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Início', href: '#inicio' },
    { label: 'Menu', href: '#menu' },
    { label: 'Experiência', href: '#experiencia' },
    { label: 'Sobre', href: '#sobre' },
    { label: 'Reservas', href: '#reservas' },
    { label: 'Localização', href: '#localizacao' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contato', href: '#contato' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-500 ${
          isScrolled
            ? 'bg-[rgba(8,5,3,0.72)] backdrop-blur-[16px] border-b border-[rgba(255,246,230,0.08)] py-3.5 shadow-2xl shadow-black/60'
            : 'bg-transparent border-b border-transparent backdrop-blur-none py-6'
        }`}
        style={{
          backdropFilter: isScrolled ? 'blur(16px)' : 'none',
          WebkitBackdropFilter: isScrolled ? 'blur(16px)' : 'none',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* Logo DOM */}
            <a href="#inicio" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-sm bg-[#120B06] border border-[#FFF6E6]/15 flex items-center justify-center transition-all group-hover:border-[#E2E580]">
                <span className="font-['Cinzel'] text-lg font-bold text-[#FFF6E6]">D</span>
              </div>
              <div className="flex flex-col">
                <span className="font-['Cinzel_Decorative','Cinzel',serif] text-xl font-bold tracking-[0.2em] text-[#FFF6E6] leading-none group-hover:text-[#E2E580] transition-colors">
                  DOM
                </span>
                <span className="text-[9px] tracking-[0.3em] uppercase text-[#FFF6E6]/60 font-sans mt-0.5">
                  Gastronomia
                </span>
              </div>
            </a>

            {/* Desktop Navigation em Rice com Opacity Levemente Reduzida e Hover 100% */}
            <nav className="hidden xl:flex items-center space-x-7 text-xs font-sans tracking-[0.18em] uppercase text-[#FFF6E6]/75">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="hover:text-[#FFF6E6] transition-colors duration-200 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-[#E2E580] hover:after:w-full after:transition-all after:duration-300"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Right Group: Status & CTA */}
            <div className="hidden sm:flex items-center gap-4">
              {/* Status Pill */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#120B06]/80 border border-[#FFF6E6]/10 text-[11px] font-sans">
                <span
                  className={`w-2 h-2 rounded-full ${
                    status.isOpenNow ? 'bg-[#E2E580] animate-pulse-glow' : 'bg-[#FF8963]/80'
                  }`}
                />
                <span className="text-[#FFF6E6]/90">{status.statusText}</span>
              </div>

              {/* Instagram link */}
              <a
                href={RESTAURANT_INFO.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @dom_gastronomia"
                className="p-2 rounded-full text-[#FFF6E6]/70 hover:text-[#E2E580] transition-colors"
                title="@dom_gastronomia"
              >
                <InstagramIcon size={17} />
              </a>

              {/* CTA Reservar em Wasabi com Texto Escuro */}
              <button
                onClick={onOpenReservation}
                className="px-5 py-2.5 rounded-sm bg-[#E2E580] hover:bg-[#ECEE9D] text-[#080604] font-sans font-semibold text-xs tracking-[0.2em] uppercase transition-all duration-300 shadow-md hover:shadow-[#E2E580]/20 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center gap-2"
              >
                <Calendar size={13} />
                <span>Reservar</span>
              </button>
            </div>

            {/* Mobile Hamburger Toggle */}
            <div className="flex xl:hidden items-center gap-2">
              <button
                onClick={onOpenReservation}
                className="sm:hidden px-3 py-1.5 rounded-sm bg-[#E2E580] text-[#080604] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Reservar
              </button>

              <button
                onClick={() => setMobileOpen(true)}
                className="p-2 text-[#FFF6E6] hover:text-[#E2E580] transition-colors focus:outline-none cursor-pointer"
                aria-label="Abrir Menu"
              >
                <Menu size={24} />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Drawer em Preto Quente Noturno */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-[#080604]/98 backdrop-blur-2xl flex flex-col p-6 xl:hidden animate-fadeIn">
          <div className="flex items-center justify-between pb-6 border-b border-[#FFF6E6]/10">
            <div className="flex items-center gap-3">
              <span className="font-['Cinzel_Decorative','Cinzel',serif] text-2xl font-bold tracking-[0.2em] text-[#FFF6E6]">
                DOM
              </span>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#FFF6E6]/60 font-sans">
                Gastronomia
              </span>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 text-[#FFF6E6]/80 hover:text-[#FFF6E6] cursor-pointer"
              aria-label="Fechar Menu"
            >
              <X size={26} />
            </button>
          </div>

          <nav className="py-8 flex flex-col space-y-5 text-base font-sans tracking-[0.2em] uppercase overflow-y-auto">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-[#FFF6E6]/80 hover:text-[#FFF6E6] transition-colors flex items-center justify-between"
              >
                <span>{link.label}</span>
                <ArrowUpRight size={14} className="opacity-40" />
              </a>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-[#FFF6E6]/10 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#FFF6E6]/70">
              <span className="w-2 h-2 rounded-full bg-[#E2E580]" />
              <span>{status.statusText} — {status.subText}</span>
            </div>

            <button
              onClick={() => {
                setMobileOpen(false);
                onOpenReservation();
              }}
              className="w-full py-3.5 rounded-sm bg-[#E2E580] text-[#080604] font-semibold text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar size={15} />
              <span>Solicitar Reserva</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
