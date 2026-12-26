import React from 'react';
import { Award, CheckCircle2, Lock, Bot, Sparkles } from 'lucide-react';
import { FACILITATOR_MILESTONES, GEAR_BONUS_POINTS } from '../data/arcadeData';
import type { CalculatorState, ScoreBreakdown } from '../utils/calculator';

interface FacilitatorPanelProps {
  state: CalculatorState;
  score: ScoreBreakdown;
  onChange: (patch: Partial<CalculatorState>) => void;
}

export const FacilitatorPanel: React.FC<FacilitatorPanelProps> = ({ state, score, onChange }) => {
  return (
    <div className="nb-card p-5 sm:p-6 bg-[#FFFDF7]">
      {/* Header with tactile toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFE066] border-[2.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center shrink-0">
            <Award size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#1E1B18] leading-tight">
              Facilitator Mode
            </h2>
            <p className="text-xs font-medium text-[#70685E]">
              Highest milestone bonus only (non-stacking)
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={state.facilitatorMode}
          onClick={() => onChange({ facilitatorMode: !state.facilitatorMode })}
          className={`relative w-16 h-9 rounded-full border-[2.5px] border-[#1E1B18] shadow-[2.5px_2.5px_0px_#1E1B18] transition-colors cursor-pointer ${
            state.facilitatorMode ? 'bg-[#6EE7B7]' : 'bg-[#E5E0D8]'
          }`}
          aria-label="Toggle Facilitator Program mode"
        >
          <span
            className={`absolute top-[2.5px] left-[2.5px] w-6 h-6 rounded-full bg-white border-2 border-[#1E1B18] transition-transform duration-200 ${
              state.facilitatorMode ? 'translate-x-7' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {!state.facilitatorMode ? (
        <div className="nb-dashed-box p-4 bg-[#FFF6E0] text-center">
          <p className="text-sm font-bold text-[#1E1B18]">Facilitator Mode is OFF</p>
          <p className="text-xs font-medium text-[#4A443D] mt-1">
            Toggle ON if you’re enrolled in the Google Cloud Arcade Facilitator cohort to track bonus milestones (+5 up to +35 pts) and the +10 GEAR AI Agent bonus!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Active Bonus Banner */}
          <div className="nb-card-sm p-3 bg-[#FFE066] flex items-center justify-between gap-2">
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#1E1B18] flex items-center gap-1.5">
              <Sparkles size={14} strokeWidth={2.75} />
              {score.highestMilestone
                ? `Active: ${score.highestMilestone.name}`
                : 'No Milestone Unlocked Yet'}
            </div>
            <span className="nb-pill px-2.5 py-0.5 bg-white font-mono-num text-xs font-extrabold">
              +{score.milestoneBonusPoints + score.gearBonusPoints} BONUS
            </span>
          </div>

          {/* 4 Milestone Cards */}
          <div className="grid grid-cols-1 gap-2.5">
            {FACILITATOR_MILESTONES.map((m) => {
              const gamesPct = Math.min(100, (state.games / m.requiredGames) * 100);
              const skillsPct = Math.min(100, (state.skillBadges / m.requiredSkillBadges) * 100);
              const gamesDone = state.games >= m.requiredGames;
              const skillsDone = state.skillBadges >= m.requiredSkillBadges;
              const achieved = gamesDone && skillsDone;
              const isHighest = score.highestMilestone?.id === m.id;

              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border-[2.5px] border-[#1E1B18] p-3 transition-all ${
                    isHighest ? 'shadow-[4px_4px_0px_#1E1B18]' : 'shadow-[2px_2px_0px_#1E1B18]'
                  }`}
                  style={{ backgroundColor: achieved ? m.softColor : '#FFFFFF' }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {achieved ? (
                        <CheckCircle2 size={17} strokeWidth={2.75} className="text-[#1E1B18] shrink-0" />
                      ) : (
                        <Lock size={15} strokeWidth={2.5} className="text-[#70685E] shrink-0" />
                      )}
                      <span className="font-display text-sm font-extrabold text-[#1E1B18]">
                        {m.name}
                      </span>
                      {isHighest && (
                        <span className="px-1.5 py-0.5 text-[10px] font-extrabold uppercase bg-[#1E1B18] text-[#FFE066] rounded-md">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <span
                      className="px-2 py-0.5 text-[11px] font-mono-num font-extrabold rounded-full border-2 border-[#1E1B18]"
                      style={{ backgroundColor: achieved ? m.color : '#FFF6E0' }}
                    >
                      +{m.bonusPoints} pts
                    </span>
                  </div>

                  {/* Dual requirement bars */}
                  <div className="grid grid-cols-2 gap-2.5 text-[11px] font-bold">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#4A443D]">Games</span>
                        <span className="font-mono-num text-[#1E1B18]">
                          {Math.min(state.games, m.requiredGames)}/{m.requiredGames}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full border-[1.5px] border-[#1E1B18] bg-white overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${gamesPct}%`,
                            backgroundColor: gamesDone ? '#6EE7B7' : '#7AC4FF',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[#4A443D]">Skills</span>
                        <span className="font-mono-num text-[#1E1B18]">
                          {Math.min(state.skillBadges, m.requiredSkillBadges)}/{m.requiredSkillBadges}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full border-[1.5px] border-[#1E1B18] bg-white overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${skillsPct}%`,
                            backgroundColor: skillsDone ? '#6EE7B7' : '#FF8DA1',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* GEAR AI Agent Extra Bonus Card */}
          <div
            className={`rounded-2xl border-[2.5px] border-[#1E1B18] p-3.5 shadow-[3px_3px_0px_#1E1B18] transition-colors ${
              score.gearEligible && state.gearBonus ? 'bg-[#FFD6DE]' : 'bg-[#FFF6E0]'
            }`}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={19} strokeWidth={2.5} />
                </div>
                <div>
                  <div className="font-display text-sm font-extrabold text-[#1E1B18] flex items-center gap-1.5">
                    GEAR AI Agent Bonus
                    <span className="px-1.5 py-0.5 text-[10px] font-mono-num font-extrabold bg-[#FFE066] border border-[#1E1B18] rounded-full">
                      +{GEAR_BONUS_POINTS}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#4A443D] mt-0.5 leading-snug">
                    {score.gearEligible
                      ? 'Milestone 1 unlocked! Check if you earned Arcade - GEAR & built your first AI Agent.'
                      : 'Requires Milestone 1 (6 Games + 18 Skill Badges) first to activate.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={state.gearBonus}
                onClick={() => onChange({ gearBonus: !state.gearBonus })}
                className={`relative shrink-0 w-12 h-7 rounded-full border-2 border-[#1E1B18] transition-colors cursor-pointer ${
                  state.gearBonus ? (score.gearEligible ? 'bg-[#FF8DA1]' : 'bg-[#FFE066]') : 'bg-white'
                }`}
                aria-label="Toggle GEAR AI Agent Bonus"
              >
                <span
                  className={`absolute top-[2px] left-[2px] w-5 h-5 rounded-full bg-white border-2 border-[#1E1B18] transition-transform duration-200 ${
                    state.gearBonus ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
