import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

/** Kawaii hand-drawn filled-outline doodle arcade bot logo */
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
    {/* Offset doodle shadow */}
    <rect x="8" y="10" width="50" height="46" rx="18" fill="#1E1B18" />
    {/* Soft body */}
    <path
      d="M19 8 C30 6.5, 42 7, 47 9 C54 12, 56 22, 55 34 C54 45, 51 52, 43 53 C32 54.5, 20 54, 15 51 C7 48, 5 38, 6 26 C7 14, 11 9.5, 19 8 Z"
      fill="#FFE066"
      stroke="#1E1B18"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    {/* Little bunny/antenna ears */}
    <path d="M22 8 C21 2.5, 26 2.5, 27 7.5" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M38 7.5 C39 2.5, 44 2.5, 43 8.5" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Kawaii screen face */}
    <rect x="14" y="16" width="33" height="20" rx="9" fill="#CFEAFF" stroke="#1E1B18" strokeWidth="2.8" />
    {/* Cute glossy eyes */}
    <circle cx="24" cy="25.5" r="3" fill="#1E1B18" />
    <circle cx="23" cy="24.3" r="1" fill="#FFFFFF" />
    <circle cx="37" cy="25.5" r="3" fill="#1E1B18" />
    <circle cx="36" cy="24.3" r="1" fill="#FFFFFF" />
    {/* Rosy blush cheeks */}
    <ellipse cx="19.5" cy="29.5" rx="2.8" ry="1.6" fill="#FF8DA1" opacity="0.85" />
    <ellipse cx="41.5" cy="29.5" rx="2.8" ry="1.6" fill="#FF8DA1" opacity="0.85" />
    {/* Tiny happy cat smile */}
    <path d="M27.5 29.2 Q30.5 32.5 33.5 29.2" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    {/* Doodle buttons */}
    <circle cx="21" cy="44" r="4.2" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="2.5" />
    <circle cx="32" cy="44" r="4.2" fill="#6EE7B7" stroke="#1E1B18" strokeWidth="2.5" />
    <path d="M40.5 40.5 L45 43.5 L40.5 47 Z" fill="#C4B5FD" stroke="#1E1B18" strokeWidth="2.3" strokeLinejoin="round" />
    {/* Tiny hand-drawn twinkle */}
    <path d="M55 8 L56.5 11.5 L60 13 L56.5 14.5 L55 18 L53.5 14.5 L50 13 L53.5 11.5 Z" fill="#FFE066" stroke="#1E1B18" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

/** Kawaii smiling cloud doodle sticker */
export const KawaiiCloudSticker: React.FC<IconProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
    <path
      d="M19 46 C10 46, 5 40, 6 33 C7 27, 12 24, 17 24 C18 15, 25 9, 34 10 C41 11, 46 15, 48 21 C53 19, 60 22, 62 28 C66 31, 66 39, 61 43 C58 46, 54 46, 48 46 Z"
      fill="#CFEAFF"
      stroke="#1E1B18"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <circle cx="28" cy="31" r="2.6" fill="#1E1B18" />
    <circle cx="43" cy="31" r="2.6" fill="#1E1B18" />
    <ellipse cx="23" cy="35" rx="3" ry="1.8" fill="#FF8DA1" />
    <ellipse cx="48" cy="35" rx="3" ry="1.8" fill="#FF8DA1" />
    <path d="M32 34.5 Q35.5 38 39 34.5" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" fill="none" />
  </svg>
);

/** Kawaii doodle sparkle star sticker */
export const KawaiiStarSticker: React.FC<{ color?: string; size?: number; className?: string }> = ({
  color = '#FFE066',
  size = 42,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 5 C35 12, 38 18, 40 20 C42 22, 50 22, 57 24 C53 31, 48 35, 47 38 C46 41, 49 49, 49 56 C41 53, 35 49, 32 49 C29 49, 23 53, 15 56 C15 49, 18 41, 17 38 C16 35, 11 31, 7 24 C14 22, 22 22, 24 20 C26 18, 29 12, 32 5 Z"
      fill={color}
      stroke="#1E1B18"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <circle cx="26.5" cy="31.5" r="2.3" fill="#1E1B18" />
    <circle cx="37.5" cy="31.5" r="2.3" fill="#1E1B18" />
    <ellipse cx="22.5" cy="35" rx="2.4" ry="1.4" fill="#FF8DA1" />
    <ellipse cx="41.5" cy="35" rx="2.4" ry="1.4" fill="#FF8DA1" />
    <path d="M29.5 34.5 Q32 37.2 34.5 34.5" stroke="#1E1B18" strokeWidth="2.2" strokeLinecap="round" fill="none" />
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
        d="M50 5 L60 19 L78 15 L80 33 L95 42 L85 58 L91 75 L73 79 L66 95 L50 85 L34 95 L27 79 L9 75 L15 58 L5 42 L20 33 L22 15 L40 19 Z"
        fill={color}
        stroke="#1E1B18"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
    </svg>
    {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
  </div>
);

/** Kawaii doodle gamepad sticker */
export const GamepadSticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M19 17 H45 C54 17, 59 24, 58 36 C57 45, 51 50, 44 49 C39 48, 37 44, 32 44 C27 44, 25 48, 20 49 C13 50, 7 45, 6 36 C5 24, 10 17, 19 17 Z"
      fill="#7AC4FF"
      stroke="#1E1B18"
      strokeWidth="3.3"
      strokeLinejoin="round"
    />
    <path d="M20 26 v12 M14 32 h12" stroke="#1E1B18" strokeWidth="3.8" strokeLinecap="round" />
    <circle cx="42" cy="27.5" r="3.4" fill="#FFE066" stroke="#1E1B18" strokeWidth="2.4" />
    <circle cx="47.5" cy="34.5" r="3.4" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="2.4" />
    <path d="M30 28 Q32 30.5 34 28" stroke="#1E1B18" strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </svg>
);

/** Kawaii doodle trivia speech bubble */
export const TriviaSticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 18 C12 11, 17 8, 24 8 H42 C50 8, 54 12, 54 19 V36 C54 43, 49 46, 42 46 H28 L16 55 V46 C13 44, 12 40, 12 36 Z"
      fill="#FF8DA1"
      stroke="#1E1B18"
      strokeWidth="3.3"
      strokeLinejoin="round"
    />
    <path
      d="M27.5 21 C27.5 18, 30 16, 33 16 C36 16, 38.5 18.2, 38.5 21 C38.5 23.8, 36.2 25, 34.2 26.2 C33 27, 33 27.8, 33 29.8"
      stroke="#1E1B18"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <circle cx="33" cy="36" r="2.6" fill="#1E1B18" />
    <ellipse cx="21" cy="32" rx="2.4" ry="1.4" fill="#FFE066" opacity="0.9" />
    <ellipse cx="45" cy="32" rx="2.4" ry="1.4" fill="#FFE066" opacity="0.9" />
  </svg>
);

/** Kawaii doodle skill hexagon badge */
export const SkillBadgeSticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 6 L53 18 C55 19.2, 56 21, 56 23 V41 C56 43, 55 44.8, 53 46 L32 58 L11 46 C9 44.8, 8 43, 8 41 V23 C8 21, 9 19.2, 11 18 Z"
      fill="#6EE7B7"
      stroke="#1E1B18"
      strokeWidth="3.3"
      strokeLinejoin="round"
    />
    <path
      d="M32 18 L35.8 25.8 L44.3 27 L38.1 33 L39.6 41.5 L32 37.3 L24.4 41.5 L25.9 33 L19.7 27 L28.2 25.8 Z"
      fill="#FFE066"
      stroke="#1E1B18"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <circle cx="29.5" cy="30.5" r="1.4" fill="#1E1B18" />
    <circle cx="34.5" cy="30.5" r="1.4" fill="#1E1B18" />
  </svg>
);

/** Kawaii doodle happy trophy */
export const TrophySticker: React.FC<IconProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path d="M18 13 H46 V28 C46 36.2, 39.7 42.5, 32 42.5 C24.3 42.5, 18 36.2, 18 28 Z" fill="#FFE066" stroke="#1E1B18" strokeWidth="3.3" strokeLinejoin="round" />
    <path d="M18 18 H10 C10 26.5, 13 30.5, 18 30.5" stroke="#1E1B18" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M46 18 H54 C54 26.5, 51 30.5, 46 30.5" stroke="#1E1B18" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
    {/* Cute smiling trophy face */}
    <circle cx="27" cy="25.5" r="2.1" fill="#1E1B18" />
    <circle cx="37" cy="25.5" r="2.1" fill="#1E1B18" />
    <ellipse cx="23.5" cy="28.5" rx="2.2" ry="1.3" fill="#FF8DA1" />
    <ellipse cx="40.5" cy="28.5" rx="2.2" ry="1.3" fill="#FF8DA1" />
    <path d="M29.5 29 Q32 32 34.5 29" stroke="#1E1B18" strokeWidth="2.1" strokeLinecap="round" fill="none" />
    <rect x="28" y="42.5" width="8" height="8" fill="#FDBA74" stroke="#1E1B18" strokeWidth="3" />
    <rect x="19" y="50" width="26" height="8" rx="4" fill="#C4B5FD" stroke="#1E1B18" strokeWidth="3" />
  </svg>
);

export const SwagIllustration: React.FC<{ tier: string; className?: string }> = ({ tier, className = '' }) => {
  if (tier === 'legend') {
    return (
      <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
        <rect x="34" y="18" width="52" height="62" rx="18" fill="#FFE066" stroke="#1E1B18" strokeWidth="4" />
        <path d="M48 18C48 10 72 10 72 18" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
        <rect x="44" y="46" width="32" height="24" rx="8" fill="#FF8DA1" stroke="#1E1B18" strokeWidth="3.5" />
        <path d="M46 56H74" stroke="#1E1B18" strokeWidth="3" strokeLinecap="round" />
        <circle cx="96" cy="24" r="10" fill="#7AC4FF" stroke="#1E1B18" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 96" className={className} fill="none" aria-hidden="true">
      <rect x="30" y="26" width="46" height="46" rx="14" transform="rotate(-7 30 26)" fill="#FDBA74" stroke="#1E1B18" strokeWidth="4" />
      <circle cx="72" cy="54" r="18" fill="#CFEAFF" stroke="#1E1B18" strokeWidth="4" />
      <circle cx="67" cy="52" r="2.2" fill="#1E1B18" />
      <circle cx="77" cy="52" r="2.2" fill="#1E1B18" />
      <path d="M69 57 Q72 60 75 57" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
};

/** Ambient hand-drawn kawaii doodle stickers floating softly around the canvas */
export const FloatingBgFigures: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
    <div
      className="absolute -left-2 top-32 opacity-80 animate-float-slow"
      style={{ '--base-rot': '-10deg' } as React.CSSProperties}
    >
      <KawaiiCloudSticker size={88} />
    </div>

    <div
      className="absolute right-5 top-28 hidden lg:block opacity-90 animate-float-reverse"
      style={{ '--base-rot': '10deg' } as React.CSSProperties}
    >
      <KawaiiStarSticker color="#FFD6DE" size={66} />
    </div>

    {/* Little doodle heart */}
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      className="absolute left-5 top-[58%] hidden xl:block opacity-85 animate-float-reverse"
      style={{ '--base-rot': '8deg' } as React.CSSProperties}
    >
      <path
        d="M32 52 C14 40, 8 28, 12 19 C15 12, 25 11, 32 19 C39 11, 49 12, 52 19 C56 28, 50 40, 32 52 Z"
        fill="#C9FBE4"
        stroke="#1E1B18"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="27" r="2.2" fill="#1E1B18" />
      <circle cx="39" cy="27" r="2.2" fill="#1E1B18" />
      <path d="M29 31 Q32 34 35 31" stroke="#1E1B18" strokeWidth="2.3" strokeLinecap="round" fill="none" />
    </svg>

    <div
      className="absolute right-4 bottom-24 hidden md:block opacity-85 animate-float-slow"
      style={{ '--base-rot': '-8deg' } as React.CSSProperties}
    >
      <KawaiiStarSticker color="#E8E1FF" size={68} />
    </div>
  </div>
);
