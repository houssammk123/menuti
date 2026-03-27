export function LogoIcon({ size = 32 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={size} height={size}>
      <defs>
        <linearGradient id="lbg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1c1917"/>
          <stop offset="100%" stopColor="#292524"/>
        </linearGradient>
        <linearGradient id="lac" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d97706"/>
          <stop offset="100%" stopColor="#ea580c"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#lbg)"/>
      <circle cx="30" cy="34" r="18" fill="none" stroke="url(#lac)" strokeWidth="2.5" opacity="0.9"/>
      <circle cx="30" cy="34" r="12" fill="none" stroke="url(#lac)" strokeWidth="1" opacity="0.4"/>
      <g transform="translate(40, 12) rotate(12)">
        <rect x="0" y="0" width="16" height="22" rx="3" fill="url(#lac)"/>
        <line x1="3.5" y1="5" x2="12.5" y2="5" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.9"/>
        <line x1="3.5" y1="9" x2="10" y2="9" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
        <line x1="3.5" y1="13" x2="11.5" y2="13" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
        <line x1="3.5" y1="17" x2="8" y2="17" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.35"/>
      </g>
      <g transform="translate(22, 26)" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
        <line x1="0" y1="0" x2="0" y2="16"/>
        <line x1="-3" y1="0" x2="-3" y2="5"/>
        <line x1="3" y1="0" x2="3" y2="5"/>
        <path d="M-3,5 Q-3,8 0,8 Q3,8 3,5" fill="none"/>
      </g>
      <g transform="translate(38, 26)" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
        <line x1="0" y1="2" x2="0" y2="16"/>
        <path d="M0,0 Q3,0 3,4 Q3,7 0,7" fill="white" fillOpacity="0.85" stroke="none"/>
        <path d="M0,0 Q3,0 3,4 Q3,7 0,7"/>
      </g>
    </svg>
  )
}

export function Logo({ size = "default" }: { size?: "small" | "default" | "large" }) {
  const iconSize = size === "small" ? 28 : size === "large" ? 40 : 32
  const textClass = size === "small" ? "text-sm" : size === "large" ? "text-xl" : "text-lg"

  return (
    <span className="inline-flex items-center gap-2">
      <LogoIcon size={iconSize} />
      <span className={`${textClass} font-black text-neutral-900`}>Menuti</span>
    </span>
  )
}
