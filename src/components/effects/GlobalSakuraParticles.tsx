import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  wobble: number;
  wobbleSpeed: number;
  rotation: number;
  rotationSpeed: number;
  flip: number;
  flipSpeed: number;
  color: string;
  opacity: number;
  maxOpacity: number;
}

export const GlobalSakuraParticles = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId: number;
    let isHidden = false;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleVisibilityChange = () => {
      isHidden = document.hidden;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const isMobile = window.innerWidth < 768;
    // Quantidade extremamente sutil: 20 no desktop, 8 no mobile (nunca rouba atenção)
    const petalCount = isMobile ? 8 : 20;

    // Paleta de pétalas sutis: rosa muito claro, rosa pastel, branco-rosado translúcido
    const colors = [
      '#FFEBF0', // rosa muito claro
      '#FFD6E0', // rosa pastel suave
      '#FFF0F5', // branco-rosado (lavender blush)
      '#FFCAD4', // rosa pastel delicado
      '#FAEDF0', // branco-pétala
    ];

    const createPetal = (startY?: number): Petal => {
      // Opacidade translúcida sutilíssima (0.12 a 0.35)
      const maxOp = isMobile
        ? Math.random() * 0.15 + 0.12
        : Math.random() * 0.18 + 0.15;
      const baseSize = isMobile ? 3.0 : 4.0;
      return {
        x: Math.random() * width,
        y: startY !== undefined ? startY : Math.random() * height,
        size: Math.random() * 2.0 + baseSize, // 3.0px a 5.0px mobile, 4.0px a 6.0px desktop
        speedY: Math.random() * 0.38 + 0.28, // queda lenta e serena
        speedX: Math.random() * 0.24 - 0.12,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.015 + 0.007, // oscilação orgânica suave
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.010,
        flip: Math.random() * Math.PI,
        flipSpeed: Math.random() * 0.018 + 0.008, // rotação tridimensional orgânica
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: startY !== undefined ? 0 : maxOp,
        maxOpacity: maxOp,
      };
    };

    const petals: Petal[] = [];
    for (let i = 0; i < petalCount; i++) {
      petals.push(createPetal());
    }

    const render = () => {
      if (!isHidden) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];

          p.wobble += p.wobbleSpeed;
          p.rotation += p.rotationSpeed;
          p.flip += p.flipSpeed;

          // Movimento senoidal lateral orgânico (como levada pelo vento suave)
          const sway = Math.sin(p.wobble) * 0.75 + p.speedX;
          p.x += sway;
          p.y += p.speedY;

          // Fade in no topo, fade out próximo à base
          if (p.y < 80) {
            p.opacity = Math.min(p.maxOpacity, p.opacity + 0.01);
          } else if (p.y > height - 80) {
            p.opacity = Math.max(0, p.opacity - 0.01);
          }

          // Reinicia quando sai da tela
          if (p.y > height + 20 || p.opacity <= 0 && p.y > height - 80) {
            petals[i] = createPetal(-15);
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;

          // Desenho da silhueta suave da pétala de Sakura
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          // Efeito 3D de tombamento suave
          const flipScale = Math.cos(p.flip);
          ctx.scale(1, flipScale);

          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.opacity;

          // Forma de pétala de cerejeira (curva oval com ponta suave)
          const r = p.size;
          ctx.moveTo(0, -r);
          ctx.bezierCurveTo(r * 0.75, -r * 0.85, r * 0.95, r * 0.35, 0, r);
          ctx.bezierCurveTo(-r * 0.95, r * 0.35, -r * 0.75, -r * 0.85, 0, -r);

          ctx.fill();
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[6] w-full h-full select-none"
    />
  );
};
