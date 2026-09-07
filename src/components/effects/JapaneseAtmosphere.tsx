import { ResponsiveImage } from '../common/ResponsiveImage';
import { useEffect, useRef } from 'react';
import type { AtmosphereSettings } from '../../types';

export const JapaneseAtmosphere = ({
  intensity = 1,
  parallaxStrength = 0.8,
  fogIntensity = 0.5,
  enableMouse = true,
}: AtmosphereSettings) => {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enableMouse) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse), (max-width: 767px)');
    let frame = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const update = () => {
      frame = 0;
      if (document.hidden || reduced.matches || coarse.matches) return;
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      container.style.setProperty('--mouse-x', `${x}px`);
      container.style.setProperty('--mouse-y', `${y}px`);
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001) frame = requestAnimationFrame(update);
    };
    const move = (event: MouseEvent) => {
      if (document.hidden || reduced.matches || coarse.matches) return;
      const bounds = container.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const reset = () => {
      stop(); x = y = targetX = targetY = 0;
      container.style.setProperty('--mouse-x', '0px');
      container.style.setProperty('--mouse-y', '0px');
    };
    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('visibilitychange', reset);
    reduced.addEventListener('change', reset);
    coarse.addEventListener('change', reset);
    return () => {
      stop();
      window.removeEventListener('mousemove', move);
      document.removeEventListener('visibilitychange', reset);
      reduced.removeEventListener('change', reset);
      coarse.removeEventListener('change', reset);
    };
  }, [enableMouse]);

  const strength = parallaxStrength * intensity;
  const transform = (x: number, y: number) => `translate3d(calc(var(--mouse-x, 0px) * ${x * strength}), calc(var(--mouse-y, 0px) * ${y * strength}), 0)`;
  const transDistant = transform(6, 4);
  const transAmbient = transform(12, 8);
  const transMist = transform(18, 12);
  const transForeground = transform(24, 16);

  return (
    <div
      ref={containerRef}
      className="dom-atmosphere absolute inset-0 overflow-hidden pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      {/* CAMADA 1: Fotografia Noturna do Restaurante Japonês (Ambiente Vivo, Madeira Escura e Luz Âmbar) */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform scale-105"
        style={{ transform: transDistant }}
      >
        <ResponsiveImage
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=85"
          alt="Ambiente noturno acolhedor e sofisticado do DOM Gastronomia"
          className="w-full h-full object-cover object-center filter brightness-[0.55] contrast-[1.25] saturate-[1.20]"
          loading="eager" fetchPriority="high" sizes="100vw"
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
