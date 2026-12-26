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
  RefreshCw,
  Trophy,
  BadgeCheck,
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
  onChangeProfile: () => void;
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
  all: { label: 'All Earned', color: '#FFE066' },
  game: { label: 'Games', color: '#E0F1FF' },
  trivia: { label: 'Trivia', color: '#FFE1E7' },
  skill: { label: 'Skills & Labs', color: '#D6FBEF' },
  special: { label: 'Certificates / Special', color: '#F4E4FF' },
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
  onChangeProfile,
}) => {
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
    /* ONE unified connected dashboard container — no scattered separated blocks */
    <section className="nb-card-lg bg-white overflow-hidden animate-pop-in">
      <div className="grid grid-cols-1 xl:grid-cols-12">
        {/* MAIN CONNECTED CONTENT AREA (9/12) */}
        <div className="xl:col-span-9 divide-y divide-[#161B26]/10">
          {/* Section 1: Greeting + Profile Summary Tickets */}
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#161B26]">
                Hello, {profile.profileName}
              </h1>

              <div className="flex flex-wrap items-center gap-2">
                {savedProfiles.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <History size={14} strokeWidth={2.25} className="text-[#667085]" />
                    {savedProfiles.map((sp) => (
                      <button
                        key={sp.url}
                        type="button"
                        onClick={() => onSelectSaved(sp.url)}
                        className={`nb-btn-sm px-3 py-1 text-[11px] ${
                          sp.url === profile.normalizedUrl ? 'bg-[#FFE066]' : 'bg-[#F7F8FC]'
                        }`}
                      >
                        {sp.name}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onChangeProfile}
                  className="nb-btn-sm px-3.5 py-1.5 bg-[#F7F8FC] text-xs text-[#161B26]"
                >
                  <RefreshCw size={13} strokeWidth={2.25} />
                  Change Profile
                </button>
              </div>
            </div>

            {/* 3 Ticket-Notched Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Ticket 1: User Name, Image, League & View Profile */}
              <div className="nb-ticket p-5 flex flex-col justify-between min-h-[188px] bg-[#2CE5AC]">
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
                  <a
                    href="#earned-badges"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 text-[#161B26] text-xs font-bold hover:bg-white transition-colors"
                  >
                    <Award size={12} strokeWidth={2.5} />
                    {validBadgesCount} Badges
                  </a>
                </div>
              </div>

              {/* Ticket 2: Total Points */}
              <div className="nb-ticket p-5 flex flex-col justify-between min-h-[188px] bg-[#FFE066]">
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

              {/* Ticket 3: Current Tier */}
              <div className="nb-ticket p-5 flex flex-col justify-between min-h-[188px] bg-[#E6A8FF]">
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
          </div>

          {/* Section 2: Facilitator Milestones */}
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFE066] flex items-center justify-center shrink-0">
                  <Target size={20} strokeWidth={2.25} className="text-[#161B26]" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#161B26] leading-tight">
                    Facilitator Milestones
                  </h2>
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
              <div className="rounded-2xl bg-[#F7F8FC] p-5 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                <div className="w-11 h-11 rounded-2xl bg-[#FFE1E7] flex items-center justify-center shrink-0">
                  <Lock size={22} strokeWidth={2.25} className="text-[#E11D48]" />
                </div>
                <div>
                  <div className="font-display text-sm font-extrabold text-[#161B26]">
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
                      className="rounded-2xl p-3.5"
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

          {/* Section 3: Bonus Quest */}
          <div className="p-5 sm:p-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFE066] flex items-center justify-center shrink-0">
                <Star size={20} strokeWidth={2.25} className="text-[#161B26]" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#161B26] leading-tight">
                  Bonus Quest
                </h2>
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

          {/* Section 4: Skill Achievement Milestones */}
          <div className="p-5 sm:p-7">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#F4E4FF] flex items-center justify-center shrink-0">
                <Trophy size={18} strokeWidth={2.25} className="text-[#7E22CE]" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold text-[#161B26] leading-tight">
                  Skill Achievements
                </h2>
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
                    className={`rounded-2xl p-3 flex flex-col items-center text-center transition-all ${
                      earned
                        ? 'bg-[#F0FDF4]'
                        : 'bg-[#F7F8FC] opacity-55 grayscale'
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

          {/* Section 5: ALWAYS-VISIBLE Full List of Earned Achievements, Labs, Skills & Certificates */}
          <div id="earned-badges" className="p-5 sm:p-7 bg-[#FAFBFF]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#D6FBEF] flex items-center justify-center shrink-0">
                  <BadgeCheck size={19} strokeWidth={2.25} className="text-[#047857]" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#161B26] leading-tight">
                    Earned Achievements, Labs &amp; Certificates
                  </h2>
                  <p className="text-[11px] font-medium text-[#667085]">
                    {validBadgesCount} counted
                    {profile.duplicatesRemoved > 0 ? ` · ${profile.duplicatesRemoved} duplicates filtered` : ''}
                    {profile.excludedCount > 0 ? ` · ${profile.excludedCount} pre-2026 skipped` : ''}
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search size={14} strokeWidth={2.25} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search badges, labs, skills..."
                  className="nb-input w-full pl-8 pr-3 py-2 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {(Object.keys(CAT_META) as (ParsedBadgeCategory | 'all' | 'excluded')[]).map((key) => {
                if (key !== 'all' && counts[key] === 0) return null;
                const active = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`nb-btn-sm px-3 py-1 text-xs ${
                      active ? 'text-[#161B26] border-[#161B26]/25' : 'bg-white text-[#475467]'
                    }`}
                    style={active ? { backgroundColor: CAT_META[key].color } : undefined}
                  >
                    {CAT_META[key].label} ({counts[key]})
                  </button>
                );
              })}
            </div>

            {filteredBadges.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredBadges.map((b, idx) => {
                  const Wrapper = b.verifyUrl ? 'a' : 'div';
                  const wrapperProps = b.verifyUrl
                    ? { href: b.verifyUrl, target: '_blank', rel: 'noopener noreferrer' }
                    : {};
                  return (
                    <Wrapper
                      key={`${b.title}-${idx}`}
                      {...wrapperProps}
                      className="rounded-xl border border-[#161B26]/10 bg-white p-3 flex items-start justify-between gap-2.5 hover:border-[#161B26]/25 hover:shadow-xs transition-all"
                    >
                      <div className="min-w-0 flex items-start gap-2.5">
                        {b.imageUrl ? (
                          <img
                            src={b.imageUrl}
                            alt={b.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className={`w-9 h-9 object-contain shrink-0 rounded-lg ${b.excluded ? 'opacity-45 grayscale' : ''}`}
                          />
                        ) : (
                          <CheckCircle2
                            size={16}
                            strokeWidth={2.5}
                            className={`shrink-0 mt-1 ${b.excluded ? 'text-[#94A3B8]' : 'text-[#10B981]'}`}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#161B26] leading-snug">
                            {b.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span
                              className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase text-[#161B26]"
                              style={{ backgroundColor: b.excluded ? '#E2E8F0' : CAT_META[b.category].color }}
                            >
                              {b.excluded ? 'Not Counted' : CAT_META[b.category].label}
                            </span>
                            {(b.excludeReason || b.earnedDate) && (
                              <span className="text-[10px] font-semibold text-[#667085]">
                                {b.excludeReason ?? b.earnedDate}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span
                        className="shrink-0 px-2 py-0.5 rounded-full font-mono-num text-[10px] font-extrabold text-[#161B26]"
                        style={{ backgroundColor: b.excluded ? '#E2E8F0' : '#F7F8FC' }}
                      >
                        {b.pointsLabel}
                      </span>
                    </Wrapper>
                  );
                })}
              </div>
            ) : (
              <div className="nb-dashed-box p-6 text-center text-xs font-bold text-[#667085]">
                No badges match your filter.
              </div>
            )}
          </div>
        </div>

        {/* CONNECTED RIGHT SIDEBAR: Arcade Swags (3/12) */}
        <aside className="xl:col-span-3 border-t xl:border-t-0 xl:border-l border-[#161B26]/10 p-5 bg-[#FCFDFE]">
          <div className="xl:sticky xl:top-24">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#FFE066] flex items-center justify-center shrink-0">
                <Gift size={18} strokeWidth={2.25} className="text-[#161B26]" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold text-[#161B26] leading-tight">
                  Arcade Swags
                </h2>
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
                    className="w-full rounded-2xl border border-[#161B26]/10 overflow-hidden text-center cursor-pointer transition-all hover:shadow-md bg-white"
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
          </div>
        </aside>
      </div>
    </section>
  );
};
