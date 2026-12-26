import React from 'react';
import { LayoutGrid, Radio } from 'lucide-react';
import { ArcadeLogoMark } from './GeometricFigures';

export type ActiveTab = 'calculator' | 'tiers' | 'updates' | 'syllabus' | 'guide';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  updatesCount?: number;
  avatarUrl?: string | null;
  profileName?: string | null;
}

const NAV_ITEMS: { id: ActiveTab; label: string; live?: boolean }[] = [
  { id: 'calculator', label: 'Home' },
  { id: 'tiers', label: 'Swags' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'updates', label: 'Updates', live: true },
  { id: 'guide', label: 'Guide' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  updatesCount = 0,
  avatarUrl,
  profileName,
}) => {
  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-4 pb-2">
      <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
        {/* Left Brand Pill */}
        <button
          type="button"
          onClick={() => onTabChange('calculator')}
          className="inline-flex items-center gap-2.5 bg-white border border-[#161B26]/10 rounded-full pl-2 pr-4 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.06)] cursor-pointer hover:shadow-[0_8px_22px_rgba(15,23,42,0.1)] transition-shadow"
        >
          <ArcadeLogoMark size={34} />
          <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-[#161B26]">
            Arcade Points Calculator
          </span>
        </button>

        {/* Center Floating White Nav Pill */}
        <nav
          className="flex items-center gap-1 bg-white border border-[#161B26]/10 rounded-full px-2 py-1.5 shadow-[0_6px_18px_rgba(15,23,42,0.06)] overflow-x-auto max-w-full"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all ${
                  isActive
                    ? 'bg-[#FFF4C2] text-[#161B26] border border-[#161B26]/10'
                    : 'text-[#475467] hover:text-[#161B26] hover:bg-[#F7F8FC]'
                }`}
              >
                {item.live && <Radio size={12} strokeWidth={2.5} className="text-[#16A34A]" />}
                <span>{item.label}</span>
                {item.live && updatesCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#E11D48] text-white text-[9px] font-extrabold leading-tight">
                    NEW
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Dark Dashboard Pill + Avatar */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onTabChange('calculator')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#161B26] text-white text-xs sm:text-sm font-bold shadow-[0_6px_18px_rgba(15,23,42,0.14)] cursor-pointer hover:opacity-92 transition-opacity"
          >
            <LayoutGrid size={15} strokeWidth={2.25} />
            Dashboard
          </button>

          {avatarUrl && (
            <button
              type="button"
              onClick={() => onTabChange('calculator')}
              title={profileName || 'Active Profile'}
              className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-[0_4px_12px_rgba(15,23,42,0.12)] cursor-pointer bg-[#D6FBEF]"
            >
              <img
                src={avatarUrl}
                alt={profileName || 'Profile avatar'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
