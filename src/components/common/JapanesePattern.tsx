export const JapanesePattern = ({ className = 'opacity-10 text-[#FFF6E6]' }: { className?: string }) => {
  return (
    <svg
      className={`w-full h-12 pointer-events-none ${className}`}
      viewBox="0 0 400 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="repeat-x"
    >
      <pattern id="seigaiha" width="40" height="20" patternUnits="userSpaceOnUse">
        <path
          d="M0 20 A20 20 0 0 1 40 20 M5 20 A15 15 0 0 1 35 20 M10 20 A10 10 0 0 1 30 20 M15 20 A5 5 0 0 1 25 20"
          stroke="currentColor"
          strokeWidth="0.8"
          fill="none"
        />
        <path
          d="M-20 10 A20 20 0 0 1 20 10 M-15 10 A15 15 0 0 1 15 10 M-10 10 A10 10 0 0 1 10 10 M-5 10 A5 5 0 0 1 5 10"
          stroke="currentColor"
          strokeWidth="0.8"
          fill="none"
        />
        <path
          d="M20 10 A20 20 0 0 1 60 10 M25 10 A15 15 0 0 1 55 10 M30 10 A10 10 0 0 1 50 10 M35 10 A5 5 0 0 1 45 10"
          stroke="currentColor"
          strokeWidth="0.8"
          fill="none"
        />
      </pattern>
      <rect width="100%" height="100%" fill="url(#seigaiha)" />
    </svg>
  );
};
