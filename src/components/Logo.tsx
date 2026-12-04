/** Adoflabs rocket mark (orange → yellow diagonal rocket with speed lines). */
export function LogoMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="adf-mark" gradientUnits="userSpaceOnUse" x1="-34" y1="38" x2="30" y2="-30">
          <stop offset="0" stopColor="#FFD43B" />
          <stop offset=".5" stopColor="#F9A11B" />
          <stop offset="1" stopColor="#EE5524" />
        </linearGradient>
      </defs>
      <g transform="rotate(45) translate(0 -4)">
        <path
          fill="url(#adf-mark)"
          d="M0-46C14-35 17-18 16-3L22 4V12L16 8V10H-16V8L-22 12V4L-16-3C-17-18-14-35 0-46Z"
        />
        <g stroke="url(#adf-mark)" strokeWidth="4.6" strokeLinecap="round">
          <path d="M-12.8 14V31" />
          <path d="M-6.4 14V45" />
          <path d="M0 14V54" />
          <path d="M6.4 14V40" />
          <path d="M12.8 14V26" />
        </g>
      </g>
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className="h-[22px] w-[22px]" />
      <span className="text-[15px] font-medium tracking-[-0.01em] text-fg">Adoflabs</span>
    </span>
  );
}
