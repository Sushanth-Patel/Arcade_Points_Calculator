import React from 'react';
import { Calculator, Gift, BookOpen, HelpCircle, Radio } from 'lucide-react';
import { ArcadeLogoMark } from './GeometricFigures';

export type ActiveTab = 'calculator' | 'tiers' | 'updates' | 'syllabus' | 'guide';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  updatesCount?: number;
  avatarUrl?: string | null;
  profileName?: string | null;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ReactNode; color: string; live?: boolean }[] = [
  { id: 'calculator', label: 'Calculator', icon: <Calculator size={16} strokeWidth={2.25} />, color: '#FFE066' },
  { id: 'tiers', label: 'Swag Tiers', icon: <Gift size={16} strokeWidth={2.25} />, color: '#FFE1E7' },
  { id: 'updates', label: 'Updates', icon: <Radio size={16} strokeWidth={2.25} />, color: '#D6FBEF', live: true },
  { id: 'syllabus', label: 'Syllabus', icon: <BookOpen size={16} strokeWidth={2.25} />, color: '#E0F1FF' },
  { id: 'guide', label: 'Guide', icon: <HelpCircle size={16} strokeWidth={2.25} />, color: '#F4E4FF' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  updatesCount = 0,
  avatarUrl,
  profileName,
}) => {
  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2">
      <div className="mx-auto max-w-7xl nb-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-white/95">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('calculator')}
          className="flex items-center gap-2.5 cursor-pointer group focus:outline-none"
        >
          <ArcadeLogoMark
            size={40}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <div className="text-left leading-tight">
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#161B26] block">
              Arcade Points Calculator
            </span>
            <span className="text-[11px] font-semibold text-[#667085]">
              Google Skills Arcade Tracker
            </span>
          </div>
        </button>

        {/* Nav Pills inside the single unified header bar */}
        <nav
          className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all border ${
                  isActive
                    ? 'text-[#161B26] border-[#161B26]/15 shadow-xs'
                    : 'bg-transparent border-transparent text-[#475467] hover:bg-[#F7F8FC] hover:text-[#161B26]'
                }`}
                style={isActive ? { backgroundColor: item.color } : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.live && updatesCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Optional active avatar chip */}
        {avatarUrl && (
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-[#161B26]/10">
            <img
              src={avatarUrl}
              alt={profileName || 'Profile avatar'}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full border border-[#161B26]/15 object-cover bg-[#D6FBEF]"
            />
            {profileName && (
              <span className="text-xs font-bold text-[#161B26] max-w-[110px] truncate">
                {profileName}
              </span>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
