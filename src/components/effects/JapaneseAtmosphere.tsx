import { useEffect, useRef, useState } from 'react';
import type { AtmosphereSettings } from '../../types';

export const JapaneseAtmosphere = ({
  intensity = 1,
  parallaxStrength = 0.8,
  fogIntensity = 0.5,
  enableMouse = true,
}: AtmosphereSettings) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check user preferences and device capabilities
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(motionQuery.matches);
    const handleMotionChange = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleMotionChange);

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  // Subtle Smooth Camera Parallax for Background Depth (No cursor dot / follower)
  useEffect(() => {
    if (!enableMouse || isReducedMotion || isMobile) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animationFrameId: number;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      targetX = (e.clientX / innerWidth - 0.5) * 2;
      targetY = (e.clientY / innerHeight - 0.5) * 2;
    };

    const updateSmoothMouse = () => {
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;
      setMousePos({ x: currentX, y: currentY });
      animationFrameId = requestAnimationFrame(updateSmoothMouse);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    animationFrameId = requestAnimationFrame(updateSmoothMouse);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [enableMouse, isReducedMotion, isMobile]);

  // Parallax Depth calculations
  const pStrength = isReducedMotion || isMobile ? 0 : parallaxStrength * intensity;
  const transDistant = `translate3d(${mousePos.x * 6 * pStrength}px, ${mousePos.y * 4 * pStrength}px, 0)`;
  const transAmbient = `translate3d(${mousePos.x * 12 * pStrength}px, ${mousePos.y * 8 * pStrength}px, 0)`;
  const transMist = `translate3d(${mousePos.x * 18 * pStrength}px, ${mousePos.y * 12 * pStrength}px, 0)`;
  const transForeground = `translate3d(${mousePos.x * 24 * pStrength}px, ${mousePos.y * 16 * pStrength}px, 0)`;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      {/* CAMADA 1: Fotografia Noturna do Restaurante Japonês (Ambiente Vivo, Madeira Escura e Luz Âmbar) */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform scale-105"
        style={{ transform: transDistant }}
      >
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=85"
          alt="Ambiente noturno acolhedor e sofisticado do DOM Gastronomia"
          className="w-full h-full object-cover object-center filter brightness-[0.55] contrast-[1.25] saturate-[1.20]"
          loading="eager"
        />

        {/* Overlays Preto Quente (#070503 e #100502) com Clareza Central e Contraste nas Bordas */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              linear-gradient(
                180deg,
                rgba(5, 3, 2, 0.35) 0%,
                rgba(7, 5, 3, 0.65) 50%,
                rgba(10, 5, 2, 0.88) 100%
              ),
              linear-gradient(
                90deg,
                rgba(7, 5, 3, 0.82) 0%,
                rgba(7, 5, 3, 0.20) 50%,
                rgba(7, 5, 3, 0.82) 100%
              )
            `,
          }}
        />

        {/* Transição Noturna Inferior para Seção Experiência (#0D0805) */}
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#070503] via-[#070503]/85 to-transparent pointer-events-none" />
      </div>

      {/* CAMADA 2: Profundidade de Madeira Escura Noturna (#070503 / #120B06) */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform opacity-30 pointer-events-none"
        style={{ transform: transAmbient }}
      >
        <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-gradient-to-tr from-[#070503] via-transparent to-transparent" />
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-gradient-to-bl from-[#070503]/90 via-transparent to-transparent" />
      </div>

      {/* CAMADA 3: Névoa Sutil Noturna Neutra */}
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out will-change-transform pointer-events-none"
        style={{ transform: transMist, opacity: 0.02 * fogIntensity }}
      >
        <div className="absolute -inset-x-10 bottom-0 h-64 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent animate-mist" />
      </div>

      {/* CAMADA 4: Iluminação Localizada (Lanternas Âmbar, Velas à Direita, Reflexos Quentes) */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform pointer-events-none"
        style={{ transform: transForeground }}
      >
        {/* Esquerda: Iluminação Sutil com Acento de Sakura */}
        <div className="absolute top-1/4 left-1/12 w-[380px] h-[380px] rounded-full bg-[#FF8963]/10 blur-[100px] pointer-events-none animate-pulse-glow" />
        
        {/* Centro-Fundo: Luz de Lanterna Âmbar Quente */}
        <div className="absolute top-1/3 left-1/3 w-[450px] h-[450px] rounded-full bg-[#DD8736]/14 blur-[120px] pointer-events-none animate-pulse-glow" />

        {/* Direita: Luz de Velas & Dourado Noturno */}
        <div className="absolute bottom-1/4 right-1/12 w-[480px] h-[480px] rounded-full bg-[#F39C12]/14 blur-[130px] pointer-events-none animate-pulse-glow" />

        {/* Reflexo Central Quente e Suave */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full bg-[#FF8963]/08 blur-[100px] pointer-events-none" />
      </div>
    </div>
  );
};
