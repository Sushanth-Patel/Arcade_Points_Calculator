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
  Trophy,
} from 'lucide-react';
import { FACILITATOR_MILESTONES, GEAR_BONUS_POINTS, SEASONS } from '../data/arcadeData';
import { formatPts, type CalculatorState, type ParsedBadgeCategory, type ScoreBreakdown } from '../utils/calculator';
import type { LiveFetchResult } from '../utils/profileFetcher';
import { KawaiiCloudSticker } from './GeometricFigures';

export interface SavedProfileEntry {
  url: string;
  name: string;
  totalPoints: number;
  tierName?: string;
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

const ACHIEVEMENT_BADGES = [
  {
    id: 'first',
    label: 'First Skill',
    req: 1,
    img: 'https://cdn.jsdelivr.net/gh/prateekrajput08/ArcadePointsCalci-jsDelivr@main/images/achievement-badges/First%20Skill.png',
  },
  {
    id: 'builder',
    label: 'Skill Builder',
    req: 10,
    img: 'https://cdn.jsdelivr.net/gh/prateekrajput08/ArcadePointsCalci-jsDelivr@main/images/achievement-badges/Skill%20Builder.png',
  },
  {
    id: 's50',
    label: '50 Skills',
    req: 50,
    img: 'https://cdn.jsdelivr.net/gh/prateekrajput08/ArcadePointsCalci-jsDelivr@main/images/achievement-badges/50%20Skills.png',
  },
  {
    id: 's100',
    label: '100 Skills',
    req: 100,
    img: 'https://cdn.jsdelivr.net/gh/prateekrajput08/ArcadePointsCalci-jsDelivr@main/images/achievement-badges/100%20Skills.png',
  },
];

const CAT_META: Record<ParsedBadgeCategory | 'all' | 'excluded', { label: string; color: string }> = {
  all: { label: 'All', color: '#FFE066' },
  game: { label: 'Games', color: '#E0F1FF' },
  trivia: { label: 'Trivia', color: '#FFE1E7' },
  skill: { label: 'Skills', color: '#D6FBEF' },
  special: { label: 'Special', color: '#F4E4FF' },
  gear: { label: 'GEAR', color: '#FFE5C7' },
  excluded: { label: 'Not Counted', color: '#F1F5F9' },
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
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [category, setCategory] = useState<ParsedBadgeCategory | 'all' | 'excluded'>('all');
  const [search, setSearch] = useState('');

  const validBadgesCount = profile.badges.filter((b) => !b.excluded).length;
  const currentTierLabel =
    score.currentTier.id === 'explorer'
      ? 'None'
      : score.currentTier.name.replace('Arcade ', '');
  const nextTier = score.nextTier;
  const tiers = SEASONS[state.season].tiers;

  const counts = useMemo(() => {
    const map: Record<ParsedBadgeCategory | 'all' | 'excluded', number> = {
      all: 0,
      game: 0,
      trivia: 0,
      skill: 0,
      special: 0,
      gear: 0,
      excluded: 0,
    };
    for (const b of profile.badges) {
      if (b.excluded) {
        map.excluded++;
      } else {
        map.all++;
        map[b.category]++;
      }
    }
    return map;
  }, [profile.badges]);

  const filteredBadges = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profile.badges.filter((badge) => {
      if (category === 'excluded') {
        if (!badge.excluded) return false;
      } else {
        if (badge.excluded) return false;
        if (category !== 'all' && badge.category !== category) return false;
      }
      if (!q) return true;
      return badge.title.toLowerCase().includes(q);
    });
  }, [profile.badges, category, search]);

  const showImg = Boolean(profile.avatarUrl) && !avatarFailed;

  return (
    <section className="mb-8 animate-pop-in">
      {/* Greeting Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#161B26]">
          Hello, {profile.profileName}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {savedProfiles.length > 1 && (
            <div className="flex items-center gap-1.5 mr-1">
              <History size={14} strokeWidth={2.25} className="text-[#667085]" />
              {savedProfiles.map((sp) => (
                <button
                  key={sp.url}
                  type="button"
                  onClick={() => onSelectSaved(sp.url)}
                  className={`nb-btn-sm px-3 py-1 text-[11px] ${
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
            <X size={16} strokeWidth={2.25} />
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout matching reference */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (9/12) */}
        <div className="xl:col-span-9 space-y-5">
          {/* 3 Ticket-Notched Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Ticket 1: Identity (Mint) */}
            <div className="nb-ticket p-5 flex flex-col justify-between min-h-[192px] bg-[#2CE5AC]">
              <div className="flex items-center gap-3.5">
                {showImg ? (
                  <img
                    src={profile.avatarUrl!}
                    alt={profile.profileName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-16 h-16 rounded-full border-[3px] border-white shadow-md object-cover shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full border-[3px] border-white shadow-md bg-[#FFF6E0] flex items-center justify-center shrink-0">
                    <KawaiiCloudSticker size={46} />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="font-display text-lg font-extrabold text-[#161B26] truncate leading-tight">
                    {profile.profileName}
                  </div>
                  <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/75 text-[11px] font-bold text-[#161B26]">
                    <CheckCircle2 size={12} strokeWidth={2.5} />
                    {profile.league ?? 'Public Profile'}
                  </span>
                  <div className="mt-1 text-xs font-semibold text-[#161B26]/75">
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#161B26] text-white text-xs font-bold hover:opacity-90 transition-opacity"
                  >
                    <Link2 size={12} strokeWidth={2.5} />
                    View Profile
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowTracker((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#161B26] text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Award size={12} strokeWidth={2.5} />
                  {showTracker ? 'Hide Badges' : 'Badge Tracker'}
                </button>
              </div>
            </div>

            {/* Ticket 2: Total Points (Butter Yellow) */}
            <div className="nb-ticket p-5 flex flex-col justify-between min-h-[192px] bg-[#FFE066]">
              <div>
                <div className="text-xs font-bold text-[#161B26]/75">Total Points</div>
                <div className="mt-1 font-mono-num text-5xl font-extrabold text-[#161B26] leading-none">
                  {formatPts(score.totalPoints)}
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="text-xs font-semibold text-[#161B26]/85 leading-snug">
                  <div>
                    Base: {formatPts(score.baseArcadePoints)} +{score.milestoneBonusPoints + score.gearBonusPoints} bonus
                  </div>
                  <div>{validBadgesCount} badges completed</div>
                </div>
                <div className="w-12 h-12 rounded-full bg-white/55 flex items-center justify-center shrink-0">
                  <Award size={24} strokeWidth={2.1} className="text-[#161B26]" />
                </div>
              </div>
            </div>

            {/* Ticket 3: Current Tier (Soft Lavender) */}
            <div className="nb-ticket p-5 flex flex-col justify-between min-h-[192px] bg-[#E6A8FF]">
              <div>
                <div className="text-xs font-bold text-[#161B26]/75">Current Tier</div>
                <div className="mt-1 font-display text-4xl sm:text-5xl font-extrabold text-[#161B26] leading-none">
                  {currentTierLabel}
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="text-xs font-semibold text-[#161B26]/85 leading-snug">
                  {nextTier ? (
                    <>
                      <div>Next: {nextTier.name.replace('Arcade ', '')}</div>
                      <div>{formatPts(score.pointsToNextTier)} pts to unlock</div>
                    </>
                  ) : (
                    <>
                      <div>Max Tier Achieved</div>
                      <div>Ready for Prize Counter</div>
                    </>
                  )}
                </div>
                <div className="w-12 h-12 rounded-full bg-white/55 flex items-center justify-center shrink-0">
                  <Gift size={24} strokeWidth={2.1} className="text-[#161B26]" />
                </div>
              </div>
            </div>
          </div>

          {/* Facilitator Milestones Card */}
          <div className="nb-card p-5 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFE066] flex items-center justify-center shrink-0">
                  <Target size={20} strokeWidth={2.25} className="text-[#161B26]" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#161B26] leading-tight">
                    Facilitator Milestones
                  </h3>
                  <p className="text-xs font-medium text-[#667085]">
                    Complete milestones to earn bonus points
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChangeState({ facilitatorMode: !state.facilitatorMode })}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wide border transition-colors cursor-pointer ${
                  state.facilitatorMode
                    ? 'bg-[#D6FBEF] text-[#047857] border-[#10B981]'
                    : 'bg-white text-[#E11D48] border-[#FDA4AF] hover:bg-[#FFF1F2]'
                }`}
              >
                {state.facilitatorMode ? 'ENABLED' : 'ENABLE'}
              </button>
            </div>

            {!state.facilitatorMode ? (
              <div className="rounded-2xl border border-[#161B26]/10 bg-[#F7F8FC] p-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                <div className="w-12 h-12 rounded-2xl bg-[#FFE1E7] flex items-center justify-center shrink-0">
                  <Lock size={24} strokeWidth={2.25} className="text-[#E11D48]" />
                </div>
                <div>
                  <div className="font-display text-base font-extrabold text-[#161B26]">
                    Enroll in Facilitator Program
                  </div>
                  <p className="text-xs font-medium text-[#667085] mt-0.5">
                    Enable Facilitator mode above to track milestone progress and bonus points.
                  </p>
                  <a
                    href="https://rsvp.withgoogle.com/events/arcade-facilitator/home"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-[#1D4ED8] underline"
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
                      className="rounded-2xl border border-[#161B26]/10 p-3.5"
                      style={{ backgroundColor: done ? m.softColor : '#F7F8FC' }}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2.5">
                        <span className="font-display text-xs font-extrabold text-[#161B26]">{m.shortName}</span>
                        <span
                          className="px-2 py-0.5 rounded-full font-mono-num text-[10px] font-extrabold text-[#161B26]"
                          style={{ backgroundColor: done ? m.color : '#FFFFFF' }}
                        >
                          +{m.bonusPoints}
                        </span>
                      </div>
                      <div className="space-y-2 text-[10px] font-bold text-[#475467]">
                        <div>
                          <div className="flex justify-between mb-0.5">
                            <span>Games</span>
                            <span className="font-mono-num text-[#161B26]">{Math.min(state.games, m.requiredGames)}/{m.requiredGames}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white overflow-hidden">
                            <div className="h-full rounded-full bg-[#38BDF8]" style={{ width: `${gPct}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-0.5">
                            <span>Skills</span>
                            <span className="font-mono-num text-[#161B26]">{Math.min(state.skillBadges, m.requiredSkillBadges)}/{m.requiredSkillBadges}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white overflow-hidden">
                            <div className="h-full rounded-full bg-[#FB7185]" style={{ width: `${sPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bonus Quest Card */}
          <div className="nb-card p-5 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFE066] flex items-center justify-center shrink-0">
                <Star size={20} strokeWidth={2.25} className="text-[#161B26]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#161B26] leading-tight">
                  Bonus Quest
                </h3>
                <p className="text-xs font-medium text-[#667085]">
                  Build your first AI Agent (GEAR) after unlocking Milestone 1
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#FFE066] font-mono-num text-xs font-extrabold text-[#161B26]">
                +{GEAR_BONUS_POINTS} pts
              </span>
              <button
                type="button"
                onClick={() => onChangeState({ gearBonus: !state.gearBonus })}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase border cursor-pointer transition-colors ${
                  state.gearBonus
                    ? 'bg-[#D6FBEF] text-[#047857] border-[#10B981]'
                    : 'bg-white text-[#E11D48] border-[#FDA4AF] hover:bg-[#FFF1F2]'
                }`}
              >
                {state.gearBonus ? 'DONE' : 'MARK AS DONE'}
              </button>
            </div>
          </div>

          {/* Achievement Badges Milestone Ribbon */}
          <div className="nb-card p-5 bg-white">
            <div className="flex items-center gap-2.5 mb-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#F4E4FF] flex items-center justify-center shrink-0">
                <Trophy size={18} strokeWidth={2.25} className="text-[#7E22CE]" />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold text-[#161B26] leading-tight">
                  Skill Achievements
                </h3>
                <p className="text-[11px] font-medium text-[#667085]">
                  {state.skillBadges} skill badges completed
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ACHIEVEMENT_BADGES.map((ab) => {
                const earned = state.skillBadges >= ab.req;
                return (
                  <div
                    key={ab.id}
                    className={`rounded-2xl border p-3 flex flex-col items-center text-center transition-all ${
                      earned
                        ? 'border-[#10B981]/40 bg-[#F0FDF4]'
                        : 'border-[#161B26]/8 bg-[#F7F8FC] opacity-55 grayscale'
                    }`}
                  >
                    <img
                      src={ab.img}
                      alt={ab.label}
                      loading="lazy"
                      className="w-14 h-14 object-contain mb-1.5"
                    />
                    <div className="font-display text-xs font-extrabold text-[#161B26]">{ab.label}</div>
                    <div className="text-[10px] font-bold text-[#667085]">
                      {earned ? 'Unlocked' : `${ab.req} needed`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expandable Badge Tracker Ledger */}
          {showTracker && (
            <div className="nb-card p-5 bg-white animate-pop-in">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(CAT_META) as (ParsedBadgeCategory | 'all' | 'excluded')[]).map((key) => {
                    if (key !== 'all' && counts[key] === 0) return null;
                    const active = category === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCategory(key)}
                        className={`nb-btn-sm px-2.5 py-1 text-xs ${
                          active ? 'text-[#161B26] border-[#161B26]/30' : 'bg-[#F7F8FC] text-[#475467]'
                        }`}
                        style={active ? { backgroundColor: CAT_META[key].color } : undefined}
                      >
                        {CAT_META[key].label} ({counts[key]})
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full lg:w-60">
                  <Search size={14} strokeWidth={2.25} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" />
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
                    className="rounded-xl border border-[#161B26]/10 bg-[#F7F8FC] p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#161B26] leading-snug line-clamp-2">
                        {b.title}
                      </div>
                      {(b.earnedDate || b.excludeReason) && (
                        <div className="text-[10px] font-semibold text-[#667085] mt-1">
                          {b.excludeReason ?? b.earnedDate}
                        </div>
                      )}
                    </div>
                    <span
                      className="shrink-0 px-2 py-0.5 rounded-full font-mono-num text-[10px] font-extrabold text-[#161B26]"
                      style={{ backgroundColor: b.excluded ? '#E2E8F0' : CAT_META[b.category].color }}
                    >
                      {b.pointsLabel}
                    </span>
                  </div>
                ))}
              </div>
              {(profile.duplicatesRemoved > 0 || profile.excludedCount > 0) && (
                <p className="mt-3 text-[11px] font-semibold text-[#667085]">
                  {profile.duplicatesRemoved > 0 && `Filtered ${profile.duplicatesRemoved} duplicate${profile.duplicatesRemoved > 1 ? 's' : ''}. `}
                  {profile.excludedCount > 0 && `Skipped ${profile.excludedCount} badge${profile.excludedCount > 1 ? 's' : ''} earned before 2026.`}
                </p>
              )}
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR (3/12): Arcade Swags */}
        <aside className="xl:col-span-3 nb-card p-4 bg-white xl:sticky xl:top-24">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#FFE066] flex items-center justify-center shrink-0">
              <Gift size={18} strokeWidth={2.25} className="text-[#161B26]" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#161B26] leading-tight">
                Arcade Swags
              </h3>
              <p className="text-[11px] font-medium text-[#667085]">Rewards {state.season}</p>
            </div>
          </div>

          <div className="space-y-3">
            {tiers.map((tier) => {
              const unlocked = score.totalPoints >= tier.minPoints;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={onOpenTiers}
                  className="w-full rounded-2xl border border-[#161B26]/10 overflow-hidden text-center cursor-pointer transition-all hover:shadow-md bg-[#F7F8FC]"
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
                        className="w-full h-28 object-contain block"
                      />
                      {unlocked && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#2CE5AC] text-[#161B26] text-[10px] font-extrabold">
                          Unlocked
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-2.5 bg-white">
                    <div className="font-display text-sm font-extrabold text-[#161B26]">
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
