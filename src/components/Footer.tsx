import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';
import { ArcadeLogoMark } from './GeometricFigures';
import { OFFICIAL_LINKS } from '../data/arcadeData';
import type { ActiveTab } from './Header';

interface FooterProps {
  onTabChange: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onTabChange }) => (
  <footer className="relative z-10 px-3 sm:px-6 pb-8 pt-6 mt-8">
    <div className="mx-auto max-w-7xl nb-card p-5 bg-[#FFF6E0] flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ArcadeLogoMark size={36} />
          <div className="text-left">
            <div className="font-display text-base font-extrabold text-[#1E1B18]">
              ArcadePop
            </div>
            <p className="text-[11px] font-semibold text-[#70685E]">
              Independent tool using official Google Skills &amp; Facilitator rules — not affiliated with Google LLC.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {(
            [
              ['calculator', 'Calculator'],
              ['tiers', 'Swag Tiers'],
              ['updates', 'Updates'],
              ['syllabus', 'Syllabus'],
              ['guide', 'Guide'],
            ] as [ActiveTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className="nb-btn-sm px-3 py-1 bg-white text-xs text-[#1E1B18]"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t-2 border-dashed border-[#1E1B18]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-[11px] font-extrabold uppercase text-[#4A443D] mr-1">
            Official Google Links:
          </span>
          {OFFICIAL_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border-2 border-[#1E1B18] text-[11px] font-bold text-[#1E1B18] hover:bg-[#FFE066] transition-colors"
            >
              {link.label}
              <ExternalLink size={11} strokeWidth={2.5} />
            </a>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4A443D]">
          <span>Soft Neobrutalism</span>
          <Heart size={13} className="fill-[#FF8DA1] text-[#1E1B18]" strokeWidth={2.5} />
          <span>GitHub Pages</span>
        </div>
      </div>
    </div>
  </footer>
);
