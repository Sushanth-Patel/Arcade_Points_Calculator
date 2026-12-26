import React, { useState, useMemo } from 'react';
import { Target, ArrowUpRight, PartyPopper } from 'lucide-react';
import { SEASONS, type SeasonId, type TierId } from '../data/arcadeData';
import { buildGoalPaths, type CalculatorState, type ScoreBreakdown, type GoalPath } from '../utils/calculator';

interface GoalPlannerProps {
  state: CalculatorState;
  score: ScoreBreakdown;
  season: SeasonId;
  onApplyPlan: (path: GoalPath) => void;
}

export const GoalPlanner: React.FC<GoalPlannerProps> = ({ state, score, season, onApplyPlan }) => {
  const tiers = SEASONS[season].tiers;
  const defaultTargetId = score.nextTier?.id ?? tiers[tiers.length - 1].id;
  const [selectedTierId, setSelectedTierId] = useState<TierId>(defaultTargetId);

  const targetTier = useMemo(
    () => tiers.find((t) => t.id === selectedTierId) ?? tiers[tiers.length - 1],
    [tiers, selectedTierId]
  );

  const paths = useMemo(() => buildGoalPaths(state, targetTier), [state, targetTier]);
  const gap = Math.max(0, targetTier.minPoints - score.totalPoints);

  return (
    <section className="nb-card p-5 sm:p-6 bg-white mt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FF8DA1] border-[2.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center shrink-0">
            <Target size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B18] leading-tight">
              Smart Goal Planner
            </h2>
            <p className="text-xs font-medium text-[#70685E]">
              Pick your dream {season} swag tier to generate concrete badge routes.
            </p>
          </div>
        </div>

        {/* Target tier pills */}
        <div className="flex flex-wrap gap-2">
          {tiers.map((tier) => {
            const active = targetTier.id === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierId(tier.id)}
                className={`nb-btn-sm px-3 py-1.5 text-xs ${
                  active ? 'text-[#1E1B18]' : 'bg-[#FFFBF0] text-[#4A443D]'
                }`}
                style={active ? { backgroundColor: tier.color } : undefined}
              >
                {tier.name.replace('Arcade ', '')} ({tier.minPoints})
              </button>
            );
          })}
        </div>
      </div>

      {gap <= 0 ? (
        <div
          className="nb-card-sm p-5 flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: targetTier.softColor }}
        >
          <div className="flex items-center gap-3">
            <PartyPopper size={28} strokeWidth={2.5} />
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#1E1B18]">
                You already unlocked {targetTier.name}!
              </h3>
              <p className="text-xs font-semibold text-[#4A443D]">
                You’re at {score.totalPoints} pts ({score.totalPoints - targetTier.minPoints} pts above the {targetTier.minPoints}-pt threshold).
                {tiers[tiers.length - 1].minPoints > score.totalPoints && ' Try targeting a higher tier above!'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-xs sm:text-sm font-bold text-[#4A443D] mb-4">
            You need <span className="px-2 py-0.5 bg-[#FFE066] border-2 border-[#1E1B18] rounded-full font-mono-num text-[#1E1B18]">{gap} more pts</span> to reach{' '}
            <strong className="text-[#1E1B18]">{targetTier.name}</strong>. Pick a strategy to preview it live:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {paths.map((path) => (
              <div
                key={path.id}
                className="nb-card-sm nb-card-hover p-4 flex flex-col justify-between bg-[#FFFDF7]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className="nb-sticker px-2.5 py-0.5 text-[10px] uppercase"
                      style={{ backgroundColor: path.color }}
                    >
                      {path.badgeLabel}
                    </span>
                    <span className="font-mono-num text-xs font-extrabold text-[#1E1B18]">
                      → {path.resultingPoints} pts
                    </span>
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#1E1B18]">
                    {path.title}
                  </h3>
                  <p className="text-xs font-medium text-[#4A443D] mt-1 leading-snug">
                    {path.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {path.addGames > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#CFEAFF] border-2 border-[#1E1B18] rounded-lg">
                        +{path.addGames} Games
                      </span>
                    )}
                    {path.addTrivia > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#FFD6DE] border-2 border-[#1E1B18] rounded-lg">
                        +{path.addTrivia} Trivia
                      </span>
                    )}
                    {path.addSkillBadges > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#C9FBE4] border-2 border-[#1E1B18] rounded-lg">
                        +{path.addSkillBadges} Skill Badges
                      </span>
                    )}
                    {path.enableFacilitator && !state.facilitatorMode && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#FFE066] border-2 border-[#1E1B18] rounded-lg">
                        Facilitator ON
                      </span>
                    )}
                    {path.enableGear && !state.gearBonus && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#E8E1FF] border-2 border-[#1E1B18] rounded-lg">
                        +10 GEAR
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyPlan(path)}
                  className="nb-btn-sm w-full mt-4 py-2 text-xs text-[#1E1B18]"
                  style={{ backgroundColor: path.color }}
                >
                  Apply This Plan
                  <ArrowUpRight size={14} strokeWidth={2.75} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
