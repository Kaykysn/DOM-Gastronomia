import { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { MobileStickyBar } from './components/layout/MobileStickyBar';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/hero/Hero';
import { ExperienceDom } from './components/experience/ExperienceDom';
import { FeaturedDishes } from './components/menu/FeaturedDishes';
import { MenuSection } from './components/menu/MenuSection';
import { GastronomicImpact } from './components/experience/GastronomicImpact';
import { AboutSection } from './components/about/AboutSection';
import { DrinksSection } from './components/experience/DrinksSection';
import { ReservationSection } from './components/reservation/ReservationSection';
import { LocationSection } from './components/location/LocationSection';
import { HoursSection } from './components/hours/HoursSection';
import { FaqSection } from './components/faq/FaqSection';
import { ContactSection } from './components/contact/ContactSection';
import { ReservationModal } from './components/ReservationModal';
import { ConciergeFloating } from './components/ConciergeFloating';
import { SakuraPetals } from './components/effects/SakuraPetals';
import { Preloader } from './components/common/Preloader';

export function App() {
  const [reservationModalOpen, setReservationModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#080604] text-[#FFF6E6] font-sans selection:bg-[#E2E580] selection:text-[#080604] relative overflow-x-hidden">
      {/* Preloader de Revelação Ágil */}
      <Preloader />

      {/* Partículas Ambientais Globais de Pétalas de Sakura em Todo o Site */}
      <SakuraPetals />

      {/* Navbar com Transparência Inicial -> Sticky Translúcida */}
      <Navbar onOpenReservation={() => setReservationModalOpen(true)} />

      <main id="main-content">
        {/* 1. HERO CINEMATOGRÁFICO (105vh, Parallax, Partículas Canvas 60fps, Névoa) */}
        <Hero onOpenReservation={() => setReservationModalOpen(true)} />

        {/* 2. A EXPERIÊNCIA DOM (Layout assimétrico, detalhe arquitetônico) */}
        <ExperienceDom />

        {/* 3. DESTAQUES DA CASA (Apresentação editorial horizontal com transição) */}
        <FeaturedDishes />

        {/* 4. NOSSO MENU (12 categorias horizontais e cards refinados) */}
        <MenuSection />

        {/* 5. EXPERIÊNCIA GASTRONÔMICA (Impacto visual em grande escala) */}
        <GastronomicImpact />

        {/* 6. SOBRE O RESTAURANTE (Estrutura para texto oficial e dados rápidos) */}
        <AboutSection />

        {/* 7. COQUETELARIA & DRINKS (Noite, iluminação âmbar lateral sobre taça) */}
        <DrinksSection />

        {/* 8. RESERVE SUA MESA (Formulário 'Solicitar Reserva' + WhatsApp) */}
        <ReservationSection />

        {/* 8. ONDE ESTAMOS (Cartão completo e botão Google Maps direto) */}
        <LocationSection />

        {/* 9. HORÁRIO DE FUNCIONAMENTO (Horários reais e indicador ABERTO AGORA) */}
        <HoursSection />

        {/* 10. FAQ (Accordion com as 9 perguntas verificadas) */}
        <FaqSection />

        {/* 11. FALE CONOSCO (Botões INSTAGRAM, LIGAR, WHATSAPP) */}
        <ContactSection />
      </main>

      {/* 12. FOOTER (Grande, elegante com padrão Seigaiha discreto) */}
      <Footer onOpenReservation={() => setReservationModalOpen(true)} />

      {/* Barra Inferior Fixa Discreta no Mobile (Ver Menu / Reservar) */}
      <MobileStickyBar onOpenReservation={() => setReservationModalOpen(true)} />

      {/* Concierge Flutuante Sutil */}
      <ConciergeFloating />

      {/* Modal de Solicitação de Reserva */}
      <ReservationModal
        isOpen={reservationModalOpen}
        onClose={() => setReservationModalOpen(false)}
      />
    </div>
  );
}

export default App;
