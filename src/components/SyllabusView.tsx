import React, { useMemo, useState } from 'react';
import { Search, Check, Clock, Layers, RefreshCw, Sparkles } from 'lucide-react';
import { BADGE_CATALOG, type BadgeCategory } from '../data/arcadeData';

interface SyllabusViewProps {
  checkedIds: string[];
  onToggleBadge: (id: string) => void;
  onSyncToCalculator: () => void;
  onClearChecked: () => void;
}

const CATEGORY_META: Record<BadgeCategory | 'all', { label: string; color: string }> = {
  all: { label: 'All Badges', color: '#FFE066' },
  game: { label: 'Games (1 pt)', color: '#7AC4FF' },
  trivia: { label: 'Trivia (1 pt)', color: '#FF8DA1' },
  skill: { label: 'Skill Badges (2=1 pt)', color: '#6EE7B7' },
  special: { label: 'Special / GEAR', color: '#C4B5FD' },
};

const DIFF_COLORS: Record<string, string> = {
  Intro: '#CFEAFF',
  Core: '#C9FBE4',
  Challenge: '#FFD6DE',
  AI: '#FFE066',
};

export const SyllabusView: React.FC<SyllabusViewProps> = ({
  checkedIds,
  onToggleBadge,
  onSyncToCalculator,
  onClearChecked,
}) => {
  const [filter, setFilter] = useState<BadgeCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BADGE_CATALOG.filter((badge) => {
      if (filter !== 'all' && badge.category !== filter) return false;
      if (!q) return true;
      return (
        badge.title.toLowerCase().includes(q) ||
        badge.track.toLowerCase().includes(q) ||
        badge.difficulty.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Banner */}
      <div className="nb-card-lg p-6 bg-[#C9FBE4] flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <span className="nb-sticker inline-flex items-center gap-1.5 px-3 py-1 bg-white text-[11px] uppercase mb-2">
            <Sparkles size={12} strokeWidth={2.75} />
            Interactive Syllabus Tracker
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1B18]">
            Arcade Badge Catalog
          </h1>
          <p className="mt-2 text-sm font-medium text-[#1E1B18]/80">
            Check off completed Arcade Games, Trivia quizzes, Skill Badges, and GEAR tracks — then hit Sync to push your exact counts straight into the Calculator!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSyncToCalculator}
            className="nb-btn px-4 py-2.5 bg-[#FFE066] text-xs sm:text-sm text-[#1E1B18]"
          >
            <RefreshCw size={16} strokeWidth={2.5} />
            Sync {checkedIds.length} Checked
          </button>
          {checkedIds.length > 0 && (
            <button
              type="button"
              onClick={onClearChecked}
              className="nb-btn-sm px-3 py-2.5 bg-white text-xs text-[#4A443D]"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Row */}
      <div className="nb-card p-4 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CATEGORY_META) as (BadgeCategory | 'all')[]).map((key) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`nb-btn-sm px-3 py-1.5 text-xs ${
                  active ? 'text-[#1E1B18]' : 'bg-[#FFFBF0] text-[#4A443D]'
                }`}
                style={active ? { backgroundColor: CATEGORY_META[key].color } : undefined}
              >
                {CATEGORY_META[key].label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            size={16}
            strokeWidth={2.5}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A443D]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search badges, tracks..."
            className="nb-input w-full pl-10 pr-3 py-2 text-xs font-semibold"
          />
        </div>
      </div>

      {/* Badge Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((badge) => {
          const isChecked = checkedSet.has(badge.id);
          const catColor = CATEGORY_META[badge.category].color;
          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => onToggleBadge(badge.id)}
              className={`nb-card-sm nb-card-hover p-4 text-left flex flex-col justify-between cursor-pointer transition-colors ${
                isChecked ? 'bg-[#FFF1B3]' : 'bg-white'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full border-2 border-[#1E1B18]"
                      style={{ backgroundColor: catColor }}
                    >
                      {badge.track}
                    </span>
                    <span
                      className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full border-2 border-[#1E1B18]"
                      style={{ backgroundColor: DIFF_COLORS[badge.difficulty] }}
                    >
                      {badge.difficulty}
                    </span>
                  </div>

                  <span
                    className={`w-7 h-7 rounded-xl border-2 border-[#1E1B18] flex items-center justify-center shrink-0 transition-colors ${
                      isChecked ? 'bg-[#6EE7B7] shadow-[1.5px_1.5px_0px_#1E1B18]' : 'bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {isChecked && <Check size={16} strokeWidth={3.5} />}
                  </span>
                </div>

                <h3 className="font-display text-base font-extrabold text-[#1E1B18] leading-snug">
                  {badge.title}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t-2 border-dashed border-[#1E1B18]/20 flex items-center justify-between text-[11px] font-bold text-[#4A443D]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Layers size={13} strokeWidth={2.5} />
                    {badge.labsCount} labs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} strokeWidth={2.5} />
                    ~{badge.estMinutes}m
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#FFF6E0] border-2 border-[#1E1B18] font-mono-num text-[#1E1B18] font-extrabold">
                  {badge.pointsLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="nb-card p-10 text-center bg-white">
          <p className="font-display text-lg font-extrabold text-[#1E1B18]">No matching badges found</p>
          <p className="text-xs font-medium text-[#70685E] mt-1">
            Try clearing your search or picking another category filter.
          </p>
        </div>
      )}
    </div>
  );
};
