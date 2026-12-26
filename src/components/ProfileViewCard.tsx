import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Search,
  ShieldCheck,
  Filter,
  Clock,
  X,
  History,
} from 'lucide-react';
import type { ParsedBadgeCategory, ScoreBreakdown } from '../utils/calculator';
import type { LiveFetchResult } from '../utils/profileFetcher';
import { KawaiiCloudSticker } from './GeometricFigures';

export interface SavedProfileEntry {
  url: string;
  name: string;
  totalPoints: number;
}

interface ProfileViewCardProps {
  profile: LiveFetchResult;
  score: ScoreBreakdown;
  savedProfiles: SavedProfileEntry[];
  onSelectSaved: (url: string) => void;
  onDismiss: () => void;
}

const CAT_META: Record<ParsedBadgeCategory | 'all', { label: string; color: string }> = {
  all: { label: 'All Badges', color: '#FFE066' },
  game: { label: 'Games', color: '#7AC4FF' },
  trivia: { label: 'Trivia', color: '#FF8DA1' },
  skill: { label: 'Skills', color: '#6EE7B7' },
  special: { label: 'Special', color: '#C4B5FD' },
  gear: { label: 'GEAR', color: '#FDBA74' },
};

export const ProfileViewCard: React.FC<ProfileViewCardProps> = ({
  profile,
  score,
  savedProfiles,
  onSelectSaved,
  onDismiss,
}) => {
  const [category, setCategory] = useState<ParsedBadgeCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    const map: Record<ParsedBadgeCategory | 'all', number> = {
      all: profile.badges.length,
      game: 0,
      trivia: 0,
      skill: 0,
      special: 0,
      gear: 0,
    };
    for (const b of profile.badges) {
      map[b.category]++;
    }
    return map;
  }, [profile.badges]);

  const filteredBadges = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profile.badges.filter((badge) => {
      if (category !== 'all' && badge.category !== category) return false;
      if (!q) return true;
      return badge.title.toLowerCase().includes(q);
    });
  }, [profile.badges, category, search]);

  return (
    <section className="nb-card-lg bg-white p-5 sm:p-6 mb-6 animate-pop-in">
      {/* Top Identity Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b-[2.5px] border-dashed border-[#1E1B18]/20">
        <div className="flex items-center gap-4 min-w-0">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.profileName}
              className="w-16 h-16 rounded-2xl border-[2.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] object-cover shrink-0 bg-[#CFEAFF]"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl border-[2.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] bg-[#FFF6E0] flex items-center justify-center shrink-0">
              <KawaiiCloudSticker size={48} />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B18] truncate">
                {profile.profileName}
              </h2>
              <span className="nb-sticker inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#6EE7B7] text-[10px] uppercase">
                <ShieldCheck size={12} strokeWidth={2.75} />
                Verified Public
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#70685E]">
              {profile.memberSince && <span>Member since {profile.memberSince}</span>}
              <span className="inline-flex items-center gap-1">
                <Clock size={12} strokeWidth={2.5} />
                Synced via {profile.sourceLabel}
              </span>
              {profile.normalizedUrl && (
                <a
                  href={profile.normalizedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-extrabold text-[#1E1B18] underline"
                >
                  Open Google Skills
                  <ExternalLink size={11} strokeWidth={2.75} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="nb-pill px-3.5 py-1.5 text-xs font-extrabold"
            style={{ backgroundColor: score.currentTier.color }}
          >
            {score.currentTier.name} · {score.totalPoints} pts
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="nb-btn-sm p-2 bg-[#FFF6E0]"
            aria-label="Close profile view"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Saved Profiles Quick Switcher */}
      {savedProfiles.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-[#70685E]">
            <History size={13} strokeWidth={2.5} />
            Recent:
          </span>
          {savedProfiles.map((sp) => (
            <button
              key={sp.url}
              type="button"
              onClick={() => onSelectSaved(sp.url)}
              className={`nb-btn-sm px-2.5 py-1 text-[11px] ${
                sp.url === profile.normalizedUrl ? 'bg-[#FFE066]' : 'bg-[#FFFBF0]'
              }`}
            >
              <span>{sp.name}</span>
              <span className="font-mono-num text-[#4A443D]">{sp.totalPoints}</span>
            </button>
          ))}
        </div>
      )}

      {/* Summary Snapshot Strip */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {[
          { label: 'Valid Badges', value: profile.badges.length, bg: '#FFF1B3' },
          { label: 'Games', value: profile.games, bg: '#CFEAFF' },
          { label: 'Trivia', value: profile.trivia, bg: '#FFD6DE' },
          { label: 'Skill Badges', value: profile.skillBadges, bg: '#C9FBE4' },
          { label: 'Bonus / GEAR', value: score.milestoneBonusPoints + score.gearBonusPoints + profile.specialBonus, bg: '#E8E1FF' },
          { label: 'Dupes Filtered', value: profile.duplicatesRemoved, bg: '#FFF6E0' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border-2 border-[#1E1B18] p-2.5 text-center shadow-[2px_2px_0px_#1E1B18]"
            style={{ backgroundColor: item.bg }}
          >
            <div className="font-mono-num text-xl font-extrabold text-[#1E1B18] leading-none">
              {item.value}
            </div>
            <div className="mt-1 text-[10px] font-extrabold uppercase text-[#4A443D]">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Category Filter Chips + Badge Search */}
      <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter size={14} strokeWidth={2.5} className="text-[#4A443D] mr-1" />
          {(Object.keys(CAT_META) as (ParsedBadgeCategory | 'all')[]).map((key) => {
            if (key !== 'all' && counts[key] === 0) return null;
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`nb-btn-sm px-2.5 py-1 text-xs ${
                  active ? 'text-[#1E1B18]' : 'bg-[#FFFBF0] text-[#4A443D]'
                }`}
                style={active ? { backgroundColor: CAT_META[key].color } : undefined}
              >
                <span>{CAT_META[key].label}</span>
                <span className="font-mono-num text-[10px] px-1.5 rounded-full bg-white/80 border border-[#1E1B18]">
                  {counts[key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            size={15}
            strokeWidth={2.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4A443D]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search earned badges..."
            className="nb-input w-full pl-9 pr-3 py-2 text-xs font-semibold"
          />
        </div>
      </div>

      {/* Itemized Badge Ledger Grid */}
      {filteredBadges.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
          {filteredBadges.map((badge, idx) => (
            <div
              key={`${badge.title}-${idx}`}
              className="rounded-2xl border-2 border-[#1E1B18] bg-[#FFFDF7] p-3 flex items-start justify-between gap-2.5 shadow-[2px_2px_0px_#1E1B18]"
            >
              <div className="min-w-0 flex items-start gap-2">
                <CheckCircle2 size={16} strokeWidth={2.75} className="text-[#16A34A] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#1E1B18] leading-snug line-clamp-2">
                    {badge.title}
                  </div>
                  <span
                    className="inline-block mt-1 px-2 py-0.5 rounded-full border border-[#1E1B18] text-[10px] font-extrabold uppercase"
                    style={{ backgroundColor: CAT_META[badge.category].color }}
                  >
                    {CAT_META[badge.category].label}
                  </span>
                </div>
              </div>
              <span className="shrink-0 px-2 py-0.5 rounded-lg bg-[#FFF6E0] border border-[#1E1B18] font-mono-num text-[10px] font-extrabold text-[#1E1B18]">
                {badge.pointsLabel}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 nb-dashed-box p-6 text-center text-xs font-bold text-[#70685E]">
          No badges match your filter.
        </div>
      )}
    </section>
  );
};
