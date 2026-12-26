import React from 'react';
import { Calculator, Gift, BookOpen, HelpCircle, Sparkles, Radio } from 'lucide-react';
import { ArcadeLogoMark } from './GeometricFigures';
import type { SeasonId } from '../data/arcadeData';

export type ActiveTab = 'calculator' | 'tiers' | 'updates' | 'syllabus' | 'guide';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  season: SeasonId;
  onSeasonChange: (season: SeasonId) => void;
  totalPoints: number;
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
  season,
  onSeasonChange,
  totalPoints,
  updatesCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 backdrop-blur-[2px]">
      <div className="mx-auto max-w-7xl nb-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF7]">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('calculator')}
          className="flex items-center gap-2.5 cursor-pointer group focus:outline-none"
        >
          <ArcadeLogoMark
            size={42}
            className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
          />
          <div className="text-left leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-extrabold tracking-tight text-[#1E1B18]">
                ArcadePop
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-extrabold uppercase bg-[#FFE066] border-2 border-[#1E1B18] rounded-full -rotate-2">
                <Sparkles size={10} strokeWidth={3} />
                {season}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#70685E]">
              Google Skills Arcade Points Calc
            </p>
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

        {/* Season Switcher + Mini Score Chip */}
        <div className="hidden md:flex items-center gap-2">
          <div
            className="flex items-center p-1 bg-[#FFF6E0] border-2 border-[#1E1B18] rounded-full shadow-[2.5px_2.5px_0px_#1E1B18]"
            role="group"
            aria-label="Season switcher"
          >
            {(['2026', '2025'] as SeasonId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSeasonChange(id)}
                className={`px-2.5 py-1 text-xs font-extrabold rounded-full transition-colors cursor-pointer ${
                  season === id ? 'bg-[#1E1B18] text-[#FFE066]' : 'text-[#4A443D] hover:text-[#1E1B18]'
                }`}
              >
                {id}
              </button>
            ))}
          </div>

          <div className="nb-pill px-3 py-1.5 bg-[#CFEAFF] text-xs font-mono-num font-extrabold">
            {totalPoints} PTS
          </div>
        </div>
      </div>
    </header>
  );
};
