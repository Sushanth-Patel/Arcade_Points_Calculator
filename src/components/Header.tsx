import React from 'react';
import { Calculator, Gift, BookOpen, HelpCircle, Radio } from 'lucide-react';
import { ArcadeLogoMark, KawaiiStarSticker } from './GeometricFigures';

export type ActiveTab = 'calculator' | 'tiers' | 'updates' | 'syllabus' | 'guide';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  updatesCount?: number;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ReactNode; color: string; live?: boolean }[] = [
  { id: 'calculator', label: 'Calculator', icon: <Calculator size={16} strokeWidth={2.5} />, color: '#FFE066' },
  { id: 'tiers', label: 'Swag Tiers', icon: <Gift size={16} strokeWidth={2.5} />, color: '#FF8DA1' },
  { id: 'updates', label: 'Updates', icon: <Radio size={16} strokeWidth={2.5} />, color: '#6EE7B7', live: true },
  { id: 'syllabus', label: 'Syllabus', icon: <BookOpen size={16} strokeWidth={2.5} />, color: '#7AC4FF' },
  { id: 'guide', label: 'Guide', icon: <HelpCircle size={16} strokeWidth={2.5} />, color: '#C4B5FD' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  updatesCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 backdrop-blur-[2px]">
      <div className="mx-auto max-w-7xl nb-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF7]">
        {/* Brand with hand-drawn kawaii doodle mascot */}
        <button
          type="button"
          onClick={() => onTabChange('calculator')}
          className="flex items-center gap-2.5 cursor-pointer group focus:outline-none"
        >
          <ArcadeLogoMark
            size={44}
            className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
          />
          <div className="text-left leading-tight">
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#1E1B18] block">
              Arcade Points Calculator
            </span>
            <span className="text-[11px] font-semibold text-[#70685E]">
              Google Skills Arcade Tracker
            </span>
          </div>
        </button>

        {/* Nav Pills */}
        <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full py-0.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`nb-btn-sm px-3 py-1.5 text-xs sm:text-sm whitespace-nowrap ${
                  isActive ? 'text-[#1E1B18]' : 'bg-white text-[#4A443D] hover:bg-[#FFF6E0]'
                }`}
                style={isActive ? { backgroundColor: item.color } : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.live && updatesCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#16A34A] border border-[#1E1B18]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Cute doodle sticker accent on desktop */}
        <div className="hidden lg:flex items-center pr-1" aria-hidden="true">
          <KawaiiStarSticker color="#FFE066" size={34} className="rotate-6" />
        </div>
      </div>
    </header>
  );
};
