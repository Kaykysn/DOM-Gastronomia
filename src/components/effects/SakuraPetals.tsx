import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  baseSize: number;
  layer: 'distant' | 'mid' | 'foreground';
  speedY: number;
  speedX: number;
  wobble: number;
  wobbleSpeed: number;
  wobbleAmplitude: number;
  rotation: number;
  rotationSpeed: number;
  flip: number;
  flipSpeed: number;
  color: string;
  opacity: number;
  maxOpacity: number;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export const SakuraPetals = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(pointer: coarse), (max-width: 767px)');
    let isReducedMotion = motionQuery.matches || mobileQuery.matches;

    const handleMotionChange = () => {
      isReducedMotion = motionQuery.matches || mobileQuery.matches;
      restart();
    };
    motionQuery.addEventListener('change', handleMotionChange);
    mobileQuery.addEventListener('change', handleMotionChange);

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId: number;
    let isHidden = document.hidden;
    let windGust = 0;
    let windTarget = 0;
    let windTimer = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      restart();
    };

    const handleVisibilityChange = () => {
      isHidden = document.hidden;
      restart();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isReducedMotion) return;
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Dynamic density by screen width:
    // Desktop: 16-28 (default 22)
    // Tablet: 10-18 (default 14)
    // Mobile: 6-12 (default 8)
    const getPetalCount = () => {
      const w = window.innerWidth;
      if (w < 640) return 8; // Mobile
      if (w < 1024) return 14; // Tablet
      return 22; // Desktop
    };

    // Delicate Japanese sakura petal palette (subtle blush, petal white, soft salmon pink)
    const colors = [
      '#FFEBF0', // Rosa muito claro translúcido
      '#FFD6E0', // Rosa pastel suave
      '#FFF0F5', // Branco-rosado (lavender blush)
      '#FFCAD4', // Rosa pétala sutil
      '#FAEDF0', // Branco seda
      '#FF8963', // Acento Salmon sutilíssimo
    ];

    const createPetal = (startY?: number): Petal => {
      const rand = Math.random();
      let layer: 'distant' | 'mid' | 'foreground';
      let baseSize: number;
      let speedY: number;
      let blur: number;
      let maxOpacity: number;

      if (rand < 0.45) {
        // Distant: menores, nítidas, movimento lento
        layer = 'distant';
        baseSize = Math.random() * 1.5 + 2.8;
        speedY = Math.random() * 0.25 + 0.22;
        blur = 0;
        maxOpacity = Math.random() * 0.15 + 0.22;
      } else if (rand < 0.80) {
        // Mid-plane: tamanho intermediário
        layer = 'mid';
        baseSize = Math.random() * 2.0 + 4.2;
        speedY = Math.random() * 0.35 + 0.30;
        blur = 0.5;
        maxOpacity = Math.random() * 0.18 + 0.35;
      } else {
        // Foreground: maiores, blur moderado, movimento mais ágil
        layer = 'foreground';
        baseSize = Math.random() * 2.2 + 5.8;
        speedY = Math.random() * 0.45 + 0.40;
        blur = 1.0;
        maxOpacity = Math.random() * 0.20 + 0.52;
      }

      return {
        x: Math.random() * width,
        y: startY !== undefined ? startY : Math.random() * height,
        baseSize,
        layer,
        speedY,
        speedX: (Math.random() - 0.5) * 0.2,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.016 + 0.008,
        wobbleAmplitude: Math.random() * 0.8 + 0.4,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.012,
        flip: Math.random() * Math.PI,
        flipSpeed: Math.random() * 0.02 + 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: startY !== undefined ? 0 : maxOpacity,
        maxOpacity,
        blur,
        offsetX: 0,
        offsetY: 0,
      };
    };

    const count = getPetalCount();
    const petals: Petal[] = [];
    for (let i = 0; i < count; i++) {
      petals.push(createPetal());
    }

    const render = () => {
      if (isHidden) return;

      ctx.clearRect(0, 0, width, height);

      // Reduced motion: draw 4 static decorative petals and stop moving
      if (isReducedMotion) {
        for (let i = 0; i < 4; i++) {
          const p = petals[i] || createPetal();
          ctx.save();
          ctx.translate(width * (0.15 + i * 0.25), height * (0.2 + (i % 2) * 0.4));
          ctx.rotate(0.4 * i);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.15;
          const r = 4;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.bezierCurveTo(r * 0.75, -r * 0.85, r * 0.95, r * 0.35, 0, r);
          ctx.bezierCurveTo(-r * 0.95, r * 0.35, -r * 0.75, -r * 0.85, 0, -r);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      // Occasional gentle wind gust simulation
      windTimer++;
      if (windTimer > 360) {
        windTarget = (Math.random() - 0.4) * 0.45; // slight right-skewed breeze
        windTimer = 0;
      }
      windGust += (windTarget - windGust) * 0.015;

      const mouseX = mouseRef.current.x;
      const mouseY = mouseRef.current.y;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];

        p.wobble += p.wobbleSpeed;
        p.rotation += p.rotationSpeed;
        p.flip += p.flipSpeed;

        // Subtle organic sine drift + gentle wind
        const drift = Math.sin(p.wobble) * p.wobbleAmplitude + p.speedX + windGust;
        p.x += drift;
        p.y += p.speedY;

        // Subtle cursor interaction (foreground petals gently disperse ±5px)
        if (p.layer === 'foreground' && mouseX > -100) {
          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 10000) { // within 100px
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 100) * 4.5;
            p.offsetX += (Math.sign(dx) * force - p.offsetX) * 0.1;
            p.offsetY += (Math.sign(dy) * 2 - p.offsetY) * 0.1;
          } else {
            p.offsetX *= 0.92;
            p.offsetY *= 0.92;
          }
        } else {
          p.offsetX = 0;
          p.offsetY = 0;
        }

        // Smooth fade-in at the top, fade-out near bottom
        if (p.y < 80) {
          p.opacity = Math.min(p.maxOpacity, p.opacity + 0.008);
        } else if (p.y > height - 90) {
          p.opacity = Math.max(0, p.opacity - 0.008);
        }

        // Recycle when falling below screen
        if (p.y > height + 20 || (p.opacity <= 0 && p.y > height - 90)) {
          petals[i] = createPetal(-15);
        }
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;

        const finalX = p.x + p.offsetX;
        const finalY = p.y + p.offsetY;

        ctx.save();
        ctx.translate(finalX, finalY);
        ctx.rotate(p.rotation);

        // 3D flip tumbling effect
        const flipScale = Math.cos(p.flip);
        ctx.scale(1, flipScale);

        if (p.blur > 0) {
          ctx.filter = `blur(${p.blur}px)`;
        }

        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;

        // Curved Japanese sakura petal silhouette
        const r = p.baseSize;
        ctx.moveTo(0, -r);
        ctx.bezierCurveTo(r * 0.78, -r * 0.88, r * 0.98, r * 0.38, 0, r);
        ctx.bezierCurveTo(-r * 0.98, r * 0.38, -r * 0.78, -r * 0.88, 0, -r);

        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    function restart() {
      cancelAnimationFrame(animId);
      if (!isHidden) animId = requestAnimationFrame(render);
    }
    restart();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      mobileQuery.removeEventListener('change', handleMotionChange);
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
