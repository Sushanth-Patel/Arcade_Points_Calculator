import React, { useState } from 'react';
import { Copy, Check, Download, RotateCcw, ArrowRight, Trophy, Flame } from 'lucide-react';
import { SEASONS, type SeasonId } from '../data/arcadeData';
import { formatPts, formatSummaryText, type CalculatorState, type ScoreBreakdown } from '../utils/calculator';
import { downloadShareCard } from '../utils/shareCard';
import { GamepadSticker, TriviaSticker, SkillBadgeSticker, TrophySticker } from './GeometricFigures';

interface ScoreboardProps {
  state: CalculatorState;
  score: ScoreBreakdown;
  season: SeasonId;
  onReset: () => void;
  onNavigateTiers: () => void;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  state,
  score,
  season,
  onReset,
  onNavigateTiers,
}) => {
  const [copied, setCopied] = useState(false);
  const seasonConfig = SEASONS[season];

  const handleCopy = async () => {
    const text = formatSummaryText(state, score);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const bonusTotal = score.milestoneBonusPoints + score.gearBonusPoints + score.specialPoints;

  return (
    <section className="mb-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Main Hero Total Card */}
      <div
        className="lg:col-span-5 nb-card-lg p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden"
        style={{ backgroundColor: score.currentTier.softColor }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className="nb-sticker inline-flex items-center gap-1.5 px-3 py-1 text-xs uppercase text-[#1E1B18]"
              style={{ backgroundColor: score.currentTier.color }}
            >
              <Trophy size={13} strokeWidth={2.75} />
              {score.currentTier.name}
            </span>
            <p className="mt-2 text-xs font-bold text-[#4A443D]">
              {seasonConfig.label} · {score.baseArcadePoints} Base + {score.milestoneBonusPoints + score.gearBonusPoints} Bonus
            </p>
          </div>
          <TrophySticker size={52} className="-rotate-6 shrink-0" />
        </div>

        <div className="my-4 flex items-baseline gap-3">
          <span
            className="font-mono-num text-6xl sm:text-7xl font-extrabold tracking-tight text-[#1E1B18] leading-none"
            aria-live="polite"
          >
            {formatPts(score.totalPoints)}
          </span>
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold text-[#1E1B18]">ARCADE PTS</div>
            <div className="text-xs font-bold text-[#4A443D]">
              {score.nextTier ? (
                <span className="inline-flex items-center gap-1">
                  <Flame size={13} className="text-[#E11D48]" strokeWidth={2.5} />
                  {formatPts(score.pointsToNextTier)} pts to {score.nextTier.name.replace('Arcade ', '')}
                </span>
              ) : (
                'MAX TIER REACHED!'
              )}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={handleCopy}
            className="nb-btn-sm px-3.5 py-2 bg-white text-xs text-[#1E1B18]"
          >
            {copied ? <Check size={14} strokeWidth={3} /> : <Copy size={14} strokeWidth={2.5} />}
            {copied ? 'Copied!' : 'Copy Summary'}
          </button>
          <button
            type="button"
            onClick={() => downloadShareCard(state, score)}
            className="nb-btn-sm px-3.5 py-2 bg-[#FFE066] text-xs text-[#1E1B18]"
          >
            <Download size={14} strokeWidth={2.5} />
            PNG Card
          </button>
          <button
            type="button"
            onClick={onReset}
            className="nb-btn-sm px-3 py-2 bg-[#FFF6E0] text-xs text-[#4A443D]"
            title="Reset all counts to 0"
          >
            <RotateCcw size={14} strokeWidth={2.5} />
            Reset
          </button>
        </div>
      </div>

      {/* Right Column: 4 Stat Cards + Segmented Tier Roadmap Bar */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {/* Games */}
          <div className="nb-card-sm nb-card-hover p-3.5 bg-[#CFEAFF] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#1E1B18]">
                Games
              </span>
              <GamepadSticker size={30} />
            </div>
            <div className="mt-2 font-mono-num text-3xl font-extrabold text-[#1E1B18]">
              {score.gamePoints}
            </div>
            <div className="text-[11px] font-bold text-[#4A443D]">
              {state.games} × 1 pt
            </div>
          </div>

          {/* Trivia */}
          <div className="nb-card-sm nb-card-hover p-3.5 bg-[#FFD6DE] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#1E1B18]">
                Trivia
              </span>
              <TriviaSticker size={30} />
            </div>
            <div className="mt-2 font-mono-num text-3xl font-extrabold text-[#1E1B18]">
              {score.triviaPoints}
            </div>
            <div className="text-[11px] font-bold text-[#4A443D]">
              {state.trivia} × 1 pt
            </div>
          </div>

          {/* Skill Badges */}
          <div className="nb-card-sm nb-card-hover p-3.5 bg-[#C9FBE4] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#1E1B18]">
                Skills
              </span>
              <SkillBadgeSticker size={30} />
            </div>
            <div className="mt-2 font-mono-num text-3xl font-extrabold text-[#1E1B18]">
              {formatPts(score.skillPoints)}
            </div>
            <div className="text-[11px] font-bold text-[#4A443D]">
              {state.skillBadges} badges (2=1pt)
            </div>
          </div>

          {/* Bonus */}
          <div className="nb-card-sm nb-card-hover p-3.5 bg-[#E8E1FF] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#1E1B18]">
                Bonus
              </span>
              <div className="w-7 h-7 rounded-xl bg-[#FFE066] border-2 border-[#1E1B18] flex items-center justify-center font-display font-extrabold text-sm">
                +
              </div>
            </div>
            <div className="mt-2 font-mono-num text-3xl font-extrabold text-[#1E1B18]">
              +{bonusTotal}
            </div>
            <div className="text-[11px] font-bold text-[#4A443D] truncate">
              {score.highestMilestone
                ? `${score.highestMilestone.shortName}${score.gearBonusPoints ? ' + GEAR' : ''}`
                : state.facilitatorMode
                  ? 'In progress'
                  : 'Manual only'}
            </div>
          </div>
        </div>

        {/* Tier Roadmap Progress Bar */}
        <div className="nb-card p-4 sm:p-5 bg-white flex-1 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1E1B18]">
                {season} Swag Tier Track
              </h2>
              <p className="text-xs font-medium text-[#70685E]">
                {score.nextTier
                  ? `${Math.round(score.overallProgressPct)}% toward max ${seasonConfig.tiers[seasonConfig.tiers.length - 1].name} (${score.maxThreshold} pts)`
                  : `Summit unlocked! Eligible for top ${season} Prize Counter rewards.`}
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateTiers}
              className="nb-btn-sm px-3 py-1.5 bg-[#FFF6E0] text-xs text-[#1E1B18] shrink-0"
            >
              View Tiers
              <ArrowRight size={13} strokeWidth={2.75} />
            </button>
          </div>

          {/* Chunky Progress Rail with Tier Markers */}
          <div className="relative pt-2 pb-7">
            <div className="h-7 rounded-full border-[2.5px] border-[#1E1B18] bg-[#FFF6E0] nb-stripes overflow-hidden relative">
              <div
                className="h-full rounded-full border-r-[2.5px] border-[#1E1B18] transition-all duration-300 ease-out"
                style={{
                  width: `${Math.max(score.totalPoints > 0 ? 4 : 0, score.overallProgressPct)}%`,
                  backgroundColor: score.currentTier.color,
                }}
              />
            </div>

            {/* Tick markers */}
            {seasonConfig.tiers.map((tier) => {
              const pct = Math.min(100, (tier.minPoints / score.maxThreshold) * 100);
              const unlocked = score.totalPoints >= tier.minPoints;
              const isEnd = pct >= 99;
              return (
                <div
                  key={tier.id}
                  className="absolute top-0 flex flex-col items-center"
                  style={{
                    left: `${pct}%`,
                    transform: isEnd ? 'translateX(-100%)' : 'translateX(-50%)',
                  }}
                >
                  <div
                    className={`w-4 h-4 rounded-full border-[2.5px] border-[#1E1B18] -mt-0.5 transition-transform ${
                      unlocked ? 'scale-110' : 'opacity-70'
                    }`}
                    style={{ backgroundColor: unlocked ? tier.color : '#FFFFFF' }}
                    title={`${tier.name}: ${tier.minPoints} pts`}
                  />
                  <div className="mt-5 text-center leading-none whitespace-nowrap">
                    <div className="font-mono-num text-[11px] font-extrabold text-[#1E1B18]">
                      {tier.minPoints}
                    </div>
                    <div className="text-[9px] font-bold uppercase text-[#70685E]">
                      {tier.name.replace('Arcade ', '')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
