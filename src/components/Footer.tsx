import React from 'react';
import { ExternalLink } from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/arcadeData';

export const Footer: React.FC = () => (
  <footer className="relative z-10 px-3 sm:px-6 pb-8 pt-6 mt-8">
    <div className="mx-auto max-w-7xl nb-card px-5 py-4 bg-[#FFF6E0] flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {OFFICIAL_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border-2 border-[#1E1B18] text-xs font-bold text-[#1E1B18] hover:bg-[#FFE066] transition-colors shadow-[2px_2px_0px_#1E1B18]"
          >
            {link.label}
            <ExternalLink size={11} strokeWidth={2.5} />
          </a>
        ))}
      </div>

      <p className="text-[11px] font-semibold text-[#70685E] text-center sm:text-right">
        Independent tool using official Google public info. Not affiliated with Google LLC.
      </p>
    </div>
  </footer>
);
