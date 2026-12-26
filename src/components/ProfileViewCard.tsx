import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Search,
  Gift,
  Award,
  Lock,
  Star,
  Target,
  Link2,
  History,
  X,
} from 'lucide-react';
import { FACILITATOR_MILESTONES, GEAR_BONUS_POINTS, SEASONS } from '../data/arcadeData';
import type { CalculatorState, ParsedBadgeCategory, ScoreBreakdown } from '../utils/calculator';
import type { LiveFetchResult } from '../utils/profileFetcher';
import { KawaiiCloudSticker } from './GeometricFigures';

export interface SavedProfileEntry {
  url: string;
  name: string;
  totalPoints: number;
}

interface ProfileViewCardProps {
  profile: LiveFetchResult;
  state: CalculatorState;
  score: ScoreBreakdown;
  savedProfiles: SavedProfileEntry[];
  onChangeState: (patch: Partial<CalculatorState>) => void;
  onSelectSaved: (url: string) => void;
  onOpenTiers: () => void;
  onDismiss: () => void;
}

const CAT_META: Record<ParsedBadgeCategory | 'all', { label: string; color: string }> = {
  all: { label: 'All', color: '#FFE066' },
  game: { label: 'Games', color: '#7AC4FF' },
  trivia: { label: 'Trivia', color: '#FF8DA1' },
  skill: { label: 'Skills', color: '#6EE7B7' },
  special: { label: 'Special', color: '#C4B5FD' },
  gear: { label: 'GEAR', color: '#FDBA74' },
};

export const ProfileViewCard: React.FC<ProfileViewCardProps> = ({
  profile,
  state,
  score,
  savedProfiles,
  onChangeState,
  onSelectSaved,
  onOpenTiers,
  onDismiss,
}) => {
  const [showTracker, setShowTracker] = useState(false);
  const [category, setCategory] = useState<ParsedBadgeCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const exactBasePoints =
    profile.games + profile.trivia + profile.skillBadges * 0.5 + profile.specialBonus;
  const displayTotal =
    exactBasePoints + score.milestoneBonusPoints + score.gearBonusPoints;
  const currentTierLabel =
    score.currentTier.id === 'explorer'
      ? 'None'
      : score.currentTier.name.replace('Arcade ', '');
  const nextTier = score.nextTier;
  const ptsToNext = nextTier ? Math.max(0, Number((nextTier.minPoints - displayTotal).toFixed(1))) : 0;

  const tiers = SEASONS[state.season].tiers;

  const counts = useMemo(() => {
    const map: Record<ParsedBadgeCategory | 'all', number> = {
      all: profile.badges.length,
      game: 0,
      trivia: 0,
      skill: 0,
      special: 0,
      gear: 0,
    };
    for (const b of profile.badges) map[b.category]++;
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
    <section className="mb-8 animate-pop-in">
      {/* Greeting Header Row — matches reference screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E1B18]">
          Hello, {profile.profileName}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {savedProfiles.length > 1 && (
            <div className="flex items-center gap-1.5 mr-1">
              <History size={14} strokeWidth={2.5} className="text-[#70685E]" />
              {savedProfiles.map((sp) => (
                <button
                  key={sp.url}
                  type="button"
                  onClick={() => onSelectSaved(sp.url)}
                  className={`nb-btn-sm px-2.5 py-1 text-[11px] ${
                    sp.url === profile.normalizedUrl ? 'bg-[#FFE066]' : 'bg-white'
                  }`}
                >
                  {sp.name}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="nb-btn-sm p-2 bg-white"
            aria-label="Close profile view"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Main Asymmetric Dashboard Grid: Left Content + Right Swag Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (9/12) */}
        <div className="xl:col-span-9 space-y-5">
          {/* 3 Ticket-Notched Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Ticket 1: Identity (Mint) */}
            <div className="nb-ticket p-5 flex flex-col justify-between min-h-[192px] bg-[#2CE5AC]">
              <div className="flex items-center gap-3.5">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.profileName}
                    className="w-16 h-16 rounded-full border-[3px] border-white shadow-[2px_2px_0px_#1E1B18] object-cover shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full border-[3px] border-white shadow-[2px_2px_0px_#1E1B18] bg-[#FFF6E0] flex items-center justify-center shrink-0">
                    <KawaiiCloudSticker size={46} />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="font-display text-lg font-extrabold text-[#1E1B18] truncate leading-tight">
                    {profile.profileName}
                  </div>
                  <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/65 border border-[#1E1B18]/40 text-[11px] font-extrabold text-[#1E1B18]">
                    <CheckCircle2 size={12} strokeWidth={2.75} />
                    {profile.league ?? 'Public Profile'}
                  </span>
                  <div className="mt-1 text-xs font-bold text-[#1E1B18]/75">
                    {profile.memberSince ? `Member since ${profile.memberSince}` : `via ${profile.sourceLabel}`}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {profile.normalizedUrl && (
                  <a
                    href={profile.normalizedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E1B18] text-white text-xs font-extrabold hover:opacity-90 transition-opacity"
                  >
                    <Link2 size={12} strokeWidth={2.75} />
                    View Profile
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowTracker((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1E1B18] text-white text-xs font-extrabold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Award size={12} strokeWidth={2.75} />
                  {showTracker ? 'Hide Badges' : 'Badge Tracker'}
                </button>
              </div>
            </div>

            {/* Ticket 2: Total Points (Butter Yellow) */}
            <div className="nb-ticket p-5 flex flex-col justify-between min-h-[192px] bg-[#FFE066]">
              <div>
                <div className="text-xs font-extrabold text-[#1E1B18]/80">Total Points</div>
                <div className="mt-1 font-mono-num text-5xl font-extrabold text-[#1E1B18] leading-none">
                  {Number.isInteger(displayTotal) ? displayTotal : displayTotal.toFixed(1)}
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="text-xs font-bold text-[#1E1B18]/85 leading-snug">
                  <div>
                    Base: {Number.isInteger(exactBasePoints) ? exactBasePoints : exactBasePoints.toFixed(1)} +{score.milestoneBonusPoints + score.gearBonusPoints} bonus
                  </div>
                  <div>{profile.badges.length} badges completed</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-white/55 border-2 border-[#1E1B18]/20 flex items-center justify-center shrink-0">
                  <Award size={24} strokeWidth={2.25} className="text-[#1E1B18]" />
                </div>
              </div>
            </div>

            {/* Ticket 3: Current Tier (Soft Lavender) */}
            <div className="nb-ticket p-5 flex flex-col justify-between min-h-[192px] bg-[#E6A8FF]">
              <div>
                <div className="text-xs font-extrabold text-[#1E1B18]/80">Current Tier</div>
                <div className="mt-1 font-display text-4xl sm:text-5xl font-extrabold text-[#1E1B18] leading-none">
                  {currentTierLabel}
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="text-xs font-bold text-[#1E1B18]/85 leading-snug">
                  {nextTier ? (
                    <>
                      <div>Next: {nextTier.name.replace('Arcade ', '')}</div>
                      <div>{ptsToNext} pts to unlock</div>
                    </>
                  ) : (
                    <>
                      <div>Max Tier Achieved</div>
                      <div>Ready for Prize Counter</div>
                    </>
                  )}
                </div>
                <div className="w-12 h-12 rounded-full bg-white/55 border-2 border-[#1E1B18]/20 flex items-center justify-center shrink-0">
                  <Gift size={24} strokeWidth={2.25} className="text-[#1E1B18]" />
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Facilitator Milestones Panel */}
          <div className="nb-card p-5 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFE066] border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
                  <Target size={20} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#1E1B18] leading-tight">
                    Facilitator Milestones
                  </h3>
                  <p className="text-xs font-medium text-[#70685E]">
                    Complete milestones to earn bonus points
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChangeState({ facilitatorMode: !state.facilitatorMode })}
                className={`nb-btn-sm px-4 py-1.5 text-xs uppercase tracking-wide ${
                  state.facilitatorMode
                    ? 'bg-[#6EE7B7] text-[#1E1B18]'
                    : 'bg-white text-[#E11D48] border-[#E11D48]'
                }`}
              >
                {state.facilitatorMode ? 'ENABLED' : 'ENABLE'}
              </button>
            </div>

            {!state.facilitatorMode ? (
              <div className="rounded-2xl border-2 border-[#1E1B18]/15 bg-[#F8FAFC] p-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                <div className="w-12 h-12 rounded-2xl bg-[#FFD6DE] border-2 border-[#1E1B18]/20 flex items-center justify-center shrink-0">
                  <Lock size={24} strokeWidth={2.5} className="text-[#E11D48]" />
                </div>
                <div>
                  <div className="font-display text-base font-extrabold text-[#1E1B18]">
                    Enroll in Facilitator Program
                  </div>
                  <p className="text-xs font-medium text-[#70685E] mt-0.5">
                    Enable Facilitator mode above to track milestone progress and bonus points.
                  </p>
                  <a
                    href="https://rsvp.withgoogle.com/events/arcade-facilitator/home"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-1 text-xs font-extrabold text-[#1D4ED8] underline"
                  >
                    Facilitator Program Portal
                    <ExternalLink size={11} strokeWidth={2.5} />
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {FACILITATOR_MILESTONES.map((m) => {
                  const gPct = Math.min(100, (state.games / m.requiredGames) * 100);
                  const sPct = Math.min(100, (state.skillBadges / m.requiredSkillBadges) * 100);
                  const done = state.games >= m.requiredGames && state.skillBadges >= m.requiredSkillBadges;
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl border-2 border-[#1E1B18] p-3"
                      style={{ backgroundColor: done ? m.softColor : '#FFFDF7' }}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="font-display text-xs font-extrabold">{m.shortName}</span>
                        <span
                          className="px-2 py-0.5 rounded-full border border-[#1E1B18] font-mono-num text-[10px] font-extrabold"
                          style={{ backgroundColor: done ? m.color : '#FFF6E0' }}
                        >
                          +{m.bonusPoints}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-[10px] font-bold">
                        <div>
                          <div className="flex justify-between">
                            <span>Games</span>
                            <span className="font-mono-num">{Math.min(state.games, m.requiredGames)}/{m.requiredGames}</span>
                          </div>
                          <div className="h-2 rounded-full border border-[#1E1B18] bg-white overflow-hidden">
                            <div className="h-full bg-[#7AC4FF]" style={{ width: `${gPct}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between">
                            <span>Skills</span>
                            <span className="font-mono-num">{Math.min(state.skillBadges, m.requiredSkillBadges)}/{m.requiredSkillBadges}</span>
                          </div>
                          <div className="h-2 rounded-full border border-[#1E1B18] bg-white overflow-hidden">
                            <div className="h-full bg-[#FF8DA1]" style={{ width: `${sPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Row 3: Bonus Quest (GEAR AI Agent) Card */}
          <div className="nb-card p-5 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFE066] border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
                <Star size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#1E1B18] leading-tight">
                  Bonus Quest
                </h3>
                <p className="text-xs font-medium text-[#70685E]">
                  Build your first AI Agent (GEAR) after unlocking Milestone 1
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="nb-pill px-3 py-1 bg-[#FFE066] font-mono-num text-xs font-extrabold">
                +{GEAR_BONUS_POINTS} pts
              </span>
              <button
                type="button"
                onClick={() => onChangeState({ gearBonus: !state.gearBonus })}
                className={`nb-btn-sm px-4 py-1.5 text-xs uppercase ${
                  state.gearBonus ? 'bg-[#6EE7B7] text-[#1E1B18]' : 'bg-white text-[#E11D48]'
                }`}
              >
                {state.gearBonus ? 'DONE' : 'MARK AS DONE'}
              </button>
            </div>
          </div>

          {/* Expandable Badge Tracker Ledger */}
          {showTracker && (
            <div className="nb-card p-5 bg-white animate-pop-in">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap gap-1.5">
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
                        {CAT_META[key].label} ({counts[key]})
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full lg:w-60">
                  <Search size={14} strokeWidth={2.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4A443D]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search badges..."
                    className="nb-input w-full pl-8 pr-3 py-1.5 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {filteredBadges.map((b, idx) => (
                  <div
                    key={`${b.title}-${idx}`}
                    className="rounded-xl border-2 border-[#1E1B18] bg-[#FFFDF7] p-2.5 flex items-start justify-between gap-2"
                  >
                    <div className="text-xs font-bold text-[#1E1B18] leading-snug line-clamp-2">
                      {b.title}
                    </div>
                    <span
                      className="shrink-0 px-2 py-0.5 rounded-full border border-[#1E1B18] font-mono-num text-[10px] font-extrabold"
                      style={{ backgroundColor: CAT_META[b.category].color }}
                    >
                      {b.pointsLabel}
                    </span>
                  </div>
                ))}
              </div>
              {profile.duplicatesRemoved > 0 && (
                <p className="mt-3 text-[11px] font-bold text-[#70685E]">
                  Automatically filtered {profile.duplicatesRemoved} duplicate badge{profile.duplicatesRemoved > 1 ? 's' : ''}.
                </p>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (3/12): Arcade Swags Sticky Sidebar */}
        <aside className="xl:col-span-3 nb-card p-4 bg-white xl:sticky xl:top-24">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#FFE066] border-2 border-[#1E1B18] flex items-center justify-center shrink-0">
              <Gift size={18} strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#1E1B18] leading-tight">
                Arcade Swags
              </h3>
              <p className="text-[11px] font-semibold text-[#70685E]">Rewards {state.season}</p>
            </div>
          </div>

          <div className="space-y-3">
            {tiers.map((tier) => {
              const unlocked = displayTotal >= tier.minPoints;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={onOpenTiers}
                  className="w-full rounded-2xl border-2 border-[#1E1B18] overflow-hidden text-center cursor-pointer transition-transform hover:-translate-y-0.5 bg-[#FFFDF7]"
                >
                  {tier.swagImage && (
                    <div
                      className="relative p-2.5 flex items-center justify-center"
                      style={{ backgroundColor: tier.softColor }}
                    >
                      <img
                        src={tier.swagImage}
                        alt={tier.name}
                        loading="lazy"
                        className={`w-full h-28 object-contain block ${unlocked ? '' : 'opacity-90'}`}
                      />
                      {unlocked && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#6EE7B7] border border-[#1E1B18] text-[10px] font-extrabold">
                          Unlocked
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-2.5 border-t-2 border-[#1E1B18]">
                    <div className="font-display text-sm font-extrabold text-[#1E1B18]">
                      {tier.name.replace('Arcade ', '')}
                    </div>
                    <div className="text-[11px] font-bold text-[#1D4ED8] font-mono-num">
                      {tier.minPoints} Points
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
};
