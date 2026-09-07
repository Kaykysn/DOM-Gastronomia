import { useEffect, useState } from 'react';

export const Preloader = () => {
  const [loading, setLoading] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Quick, elegant reveal: 600ms display, 400ms fadeout
    const timer = setTimeout(() => {
      setFading(true);
      const removeTimer = setTimeout(() => setLoading(false), 450);
      return () => clearTimeout(removeTimer);
    }, 650);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#070503] flex flex-col items-center justify-center transition-opacity duration-500 pointer-events-none ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="w-14 h-14 rounded-sm bg-[#120B06] border border-[#E2E580]/50 flex items-center justify-center animate-pulse">
          <span className="font-['Cinzel'] text-2xl font-bold text-[#FFF6E6]">D</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-8 bg-[#E2E580]/40" />
          <span className="font-['Cinzel_Decorative','Cinzel',serif] text-xl font-bold tracking-[0.3em] text-[#FFF6E6]">
            DOM
          </span>
          <span className="h-[1px] w-8 bg-[#E2E580]/40" />
        </div>
        <span className="text-[10px] tracking-[0.35em] uppercase text-[#FFF6E6]/50 font-sans">
          Gastronomia
        </span>
      </div>
    </div>
  );
};
