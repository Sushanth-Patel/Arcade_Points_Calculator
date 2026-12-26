import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export const ArcadeLogoMark: React.FC<IconProps> = ({ className = '', size = 44 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="7" y="7" width="52" height="52" rx="16" fill="#1E1B18" />
    <rect x="4" y="4" width="52" height="52" rx="16" fill="#FFE066" stroke="#1E1B18" strokeWidth="3.5" />
    <rect x="14" y="16" width="32" height="20" rx="8" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="3" />
    <circle cx="24" cy="26" r="3" fill="#1E1B18" />
    <circle cx="36" cy="26" r="3" fill="#1E1B18" />
    <path d="M26 30.5c2 2 6 2 8 0" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="20" cy="45" r="4.5" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="2.5" />
    <circle cx="31" cy="45" r="4.5" fill="#6EE7B7" stroke="#1E1B18" strokeWidth="2.5" />
    <rect x="39" y="41" width="9" height="8" rx="4" fill="#C4B5FD" stroke="#1E1B18" strokeWidth="2.5" />
  </svg>
);

export const StarburstFigure: React.FC<{ color?: string; size?: number; className?: string; children?: React.ReactNode }> = ({
  color = '#FFE066',
  size = 64,
  className = '',
  children,
}) => (
  <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[3px_3px_0px_#1E1B18]" aria-hidden="true">
      <path
        d="M50 4 L61 18 L79 14 L81 32 L96 42 L86 58 L92 75 L74 80 L67 96 L50 86 L33 96 L26 80 L8 75 L14 58 L4 42 L19 32 L21 14 L39 18 Z"
        fill={color}
        stroke="#1E1B18"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
    </svg>
    {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
  </div>
);

export const GamepadSticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="16" width="52" height="34" rx="16" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="3.5" />
    <path d="M21 26v14M14 33h14" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
    <circle cx="42" cy="29" r="3.5" fill="#FFE066" stroke="#1E1B18" strokeWidth="2.5" />
    <circle cx="48" cy="36" r="3.5" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="2.5" />
  </svg>
);

export const TriviaSticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 16C12 11.5817 15.5817 8 20 8H44C48.4183 8 52 11.5817 52 16V38C52 42.4183 48.4183 46 44 46H28L16 56V46H20C15.5817 46 12 42.4183 12 38V16Z"
      fill="#FF8DA1"
      stroke="#1E1B18"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <path
      d="M27 22C27 19.2 29.3 17 32.2 17C35.2 17 37.5 19.1 37.5 21.8C37.5 24.4 35.5 25.5 33.4 26.7C32.3 27.3 32 28.1 32 29.8"
      stroke="#1E1B18"
      strokeWidth="3.8"
      strokeLinecap="round"
    />
    <circle cx="32" cy="36.5" r="2.6" fill="#1E1B18" />
  </svg>
);

export const SkillBadgeSticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 6L54 18V40L32 58L10 40V18L32 6Z"
      fill="#6EE7B7"
      stroke="#1E1B18"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <path
      d="M32 18L35.8 26.1L44.6 27.2L38.1 33.3L39.8 42L32 37.7L24.2 42L25.9 33.3L19.4 27.2L28.2 26.1L32 18Z"
      fill="#FFE066"
      stroke="#1E1B18"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const TrophySticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path d="M18 14H46V28C46 36.2843 39.732 43 32 43C24.268 43 18 36.2843 18 28V14Z" fill="#FFE066" stroke="#1E1B18" strokeWidth="3.5" />
    <path d="M18 19H10C10 27 13 31 18 31" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M46 19H54C54 27 51 31 46 31" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="28" y="43" width="8" height="8" fill="#FDBA74" stroke="#1E1B18" strokeWidth="3" />
    <rect x="20" y="51" width="24" height="7" rx="3.5" fill="#C4B5FD" stroke="#1E1B18" strokeWidth="3" />
  </svg>
);

export const SwagIllustration: React.FC<{ tier: string; className?: string }> = ({ tier, className = '' }) => {
  if (tier === 'legend') {
    return (
      <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
        {/* Backpack figure */}
        <rect x="34" y="18" width="52" height="62" rx="18" fill="#FFE066" stroke="#1E1B18" strokeWidth="4" />
        <path d="M48 18C48 10 72 10 72 18" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
        <rect x="44" y="46" width="32" height="24" rx="8" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="3.5" />
        <path d="M46 56H74" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        <circle cx="96" cy="24" r="10" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="3" />
        <path d="M20 34L23 41L30 44L23 47L20 54L17 47L10 44L17 41L20 34Z" fill="#6EE7B7" stroke="#1E1B18" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (tier === 'champion') {
    return (
      <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
        {/* Hoodie figure */}
        <path d="M40 24L22 36L28 54L38 48V78H82V48L92 54L98 36L80 24L60 32L40 24Z" fill="#C4B5FD" stroke="#1E1B18" strokeWidth="4" strokeLinejoin="round" />
        <path d="M44 24C44 12 76 12 76 24" fill="#FFE066" stroke="#1E1B18" strokeWidth="4" />
        <path d="M48 60H72V70H48V60Z" fill="#CFEAFF" stroke="#1E1B18" strokeWidth="3" />
        <circle cx="22" cy="18" r="6" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="2.5" />
        <rect x="92" y="64" width="14" height="14" rx="4" transform="rotate(15 92 64)" fill="#6EE7B7" stroke="#1E1B18" strokeWidth="2.5" />
      </svg>
    );
  }
  if (tier === 'ranger') {
    return (
      <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
        {/* Graphic Tee */}
        <path d="M38 20L18 34L28 48L38 42V78H82V42L92 48L102 34L82 20H72C72 26 48 26 48 20H38Z" fill="#6EE7B7" stroke="#1E1B18" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="60" cy="49" r="11" fill="#FFE066" stroke="#1E1B18" strokeWidth="3" />
        <path d="M55 49L59 53L66 45" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="96" cy="20" r="6" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="2.5" />
      </svg>
    );
  }
  if (tier === 'trooper') {
    return (
      <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
        {/* Insulated bottle + Mug */}
        <rect x="34" y="26" width="24" height="54" rx="10" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="4" />
        <rect x="39" y="16" width="14" height="10" rx="4" fill="#FFE066" stroke="#1E1B18" strokeWidth="3.5" />
        <rect x="64" y="42" width="28" height="36" rx="8" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="4" />
        <path d="M92 50H98C103 50 103 68 98 68H92" stroke="#1E1B18" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M22 24L25 30L31 33L25 36L22 42L19 36L13 33L19 30L22 24Z" fill="#FFE066" stroke="#1E1B18" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
      {/* Sticker Pack & Pen */}
      <rect x="30" y="26" width="46" height="46" rx="12" transform="rotate(-8 30 26)" fill="#FDBA74" stroke="#1E1B18" strokeWidth="4" />
      <circle cx="72" cy="54" r="18" fill="#CFEAFF" stroke="#1E1B18" strokeWidth="4" />
      <path d="M46 42L50 50L58 51L52 56L54 64L46 60L38 64L40 56L34 51L42 50L46 42Z" fill="#FFE066" stroke="#1E1B18" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
};

export const FloatingBgFigures: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
    {/* Top-left chunky cloud diamond */}
    <svg
      width="92"
      height="92"
      viewBox="0 0 100 100"
      className="absolute -left-5 top-28 opacity-75 animate-float-slow"
      style={{ '--base-rot': '-12deg' } as React.CSSProperties}
    >
      <rect x="18" y="18" width="64" height="64" rx="20" fill="#CFEAFF" stroke="#1E1B18" strokeWidth="4" />
      <circle cx="50" cy="50" r="14" fill="#FFE066" stroke="#1E1B18" strokeWidth="3.5" />
    </svg>

    {/* Top-right starburst */}
    <svg
      width="86"
      height="86"
      viewBox="0 0 100 100"
      className="absolute right-4 top-24 hidden lg:block opacity-85 animate-float-reverse"
      style={{ '--base-rot': '10deg' } as React.CSSProperties}
    >
      <path
        d="M50 6 L60 24 L80 20 L78 40 L94 52 L76 62 L78 82 L58 76 L46 92 L38 74 L18 76 L24 56 L8 44 L26 36 L26 16 L44 24 Z"
        fill="#FFD6DE"
        stroke="#1E1B18"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>

    {/* Mid-left pill zigzag */}
    <svg
      width="74"
      height="74"
      viewBox="0 0 100 100"
      className="absolute left-3 top-[58%] hidden xl:block opacity-80 animate-float-reverse"
      style={{ '--base-rot': '8deg' } as React.CSSProperties}
    >
      <circle cx="50" cy="50" r="36" fill="#C9FBE4" stroke="#1E1B18" strokeWidth="4" />
      <path d="M28 52 L40 38 L52 60 L64 40 L74 52" stroke="#1E1B18" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>

    {/* Bottom-right rounded triangle */}
    <svg
      width="84"
      height="84"
      viewBox="0 0 100 100"
      className="absolute -right-3 bottom-24 hidden md:block opacity-80 animate-float-slow"
      style={{ '--base-rot': '-8deg' } as React.CSSProperties}
    >
      <path
        d="M50 14 Q56 14 60 20 L86 68 Q90 78 78 78 L22 78 Q10 78 14 68 L40 20 Q44 14 50 14 Z"
        fill="#E8E1FF"
        stroke="#1E1B18"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);
