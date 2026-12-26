import React from 'react';
import { Minus, Plus, Zap, RefreshCw } from 'lucide-react';
import type { CalculatorState, ScoreBreakdown } from '../utils/calculator';
import { GamepadSticker, TriviaSticker, SkillBadgeSticker } from './GeometricFigures';

interface CalculatorControlsProps {
  state: CalculatorState;
  score: ScoreBreakdown;
  onChange: (patch: Partial<CalculatorState>) => void;
  checkedCounts: { games: number; trivia: number; skillBadges: number; specialBonus: number };
  onSyncFromChecklist: () => void;
}

interface CounterRowProps {
  label: string;
  rule: string;
  value: number;
  max: number;
  pointsDisplay: string;
  bgColor: string;
  sliderClass: string;
  icon: React.ReactNode;
  hint?: React.ReactNode;
  onChange: (val: number) => void;
}

const CounterRow: React.FC<CounterRowProps> = ({
  label,
  rule,
  value,
  max,
  pointsDisplay,
  bgColor,
  sliderClass,
  icon,
  hint,
  onChange,
}) => {
  const clamp = (n: number) => Math.max(0, Math.min(200, Math.floor(n) || 0));

  return (
    <div className="nb-card-sm p-4" style={{ backgroundColor: bgColor }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[2px_2px_0px_#1E1B18] flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div>
            <div className="font-display text-base font-extrabold text-[#1E1B18] leading-tight">
              {label}
            </div>
            <div className="text-xs font-bold text-[#4A443D]">{rule}</div>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2">
          <span className="nb-pill px-2.5 py-1 bg-white text-[11px] font-mono-num font-extrabold">
            {pointsDisplay}
          </span>
          <button
            type="button"
            onClick={() => onChange(clamp(value - 1))}
            className="nb-btn-sm w-9 h-9 bg-white text-[#1E1B18]"
            aria-label={`Decrease ${label}`}
          >
            <Minus size={16} strokeWidth={3} />
          </button>
          <input
            type="number"
            min={0}
            max={200}
            value={value}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            aria-label={`${label} count`}
            className="nb-input w-16 py-1.5 text-center font-mono-num text-base font-extrabold text-[#1E1B18]"
          />
          <button
            type="button"
            onClick={() => onChange(clamp(value + 1))}
            className="nb-btn-sm w-9 h-9 bg-[#FFE066] text-[#1E1B18]"
            aria-label={`Increase ${label}`}
          >
            <Plus size={16} strokeWidth={3} />
          </button>
        </div>
      </div>

      {/* Chunky slider */}
      <div className="mt-3.5 flex items-center gap-3">
        <span className="text-[11px] font-mono-num font-bold text-[#4A443D] w-4">0</span>
        <input
          type="range"
          min={0}
          max={Math.max(max, value)}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className={`nb-range ${sliderClass}`}
          aria-label={`${label} slider`}
        />
        <span className="text-[11px] font-mono-num font-bold text-[#4A443D] w-7 text-right">
          {Math.max(max, value)}
        </span>
      </div>

      {hint && <div className="mt-2.5">{hint}</div>}
    </div>
  );
};

export const CalculatorControls: React.FC<CalculatorControlsProps> = ({
  state,
  score,
  onChange,
  checkedCounts,
  onSyncFromChecklist,
}) => {
  const totalChecked =
    checkedCounts.games + checkedCounts.trivia + checkedCounts.skillBadges + checkedCounts.specialBonus;

  return (
    <div className="nb-card p-5 sm:p-6 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B18]">
            Badge Counters
          </h2>
          <p className="text-xs font-medium text-[#70685E]">
            Drag sliders, tap steppers, or sync directly from your Syllabus checklist.
          </p>
        </div>

        {totalChecked > 0 && (
          <button
            type="button"
            onClick={onSyncFromChecklist}
            className="nb-btn-sm px-3 py-1.5 bg-[#C9FBE4] text-xs text-[#1E1B18]"
          >
            <RefreshCw size={13} strokeWidth={2.75} />
            Sync Checklist ({totalChecked})
          </button>
        )}
      </div>

      <div className="space-y-3.5">
        <CounterRow
          label="Arcade Game Badges"
          rule="Level 1, 2, 3, Base Camp & Special Games · 1 pt each"
          value={state.games}
          max={35}
          pointsDisplay={`+${score.gamePoints} pts`}
          bgColor="#EAF5FF"
          sliderClass="nb-range-blue"
          icon={<GamepadSticker size={30} />}
          onChange={(games) => onChange({ games })}
        />

        <CounterRow
          label="Trivia Badges"
          rule="Weekly & Monthly Arcade Trivia quizzes · 1 pt each"
          value={state.trivia}
          max={24}
          pointsDisplay={`+${score.triviaPoints} pts`}
          bgColor="#FFECF0"
          sliderClass="nb-range-coral"
          icon={<TriviaSticker size={30} />}
          onChange={(trivia) => onChange({ trivia })}
        />

        <CounterRow
          label="Skill Badges"
          rule="Hands-on Challenge Lab badges · 2 badges = 1 pt"
          value={state.skillBadges}
          max={80}
          pointsDisplay={`+${score.skillPoints} pts`}
          bgColor="#E5FDF1"
          sliderClass="nb-range-mint"
          icon={<SkillBadgeSticker size={30} />}
          onChange={(skillBadges) => onChange({ skillBadges })}
          hint={
            <div className="flex items-center gap-2 text-xs font-bold">
              {score.unpairedSkillBadge ? (
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFE066] border-2 border-[#1E1B18] text-[#1E1B18]">
                  ⚡ 1 unpaired badge! Finish 1 more Skill Badge to earn +1 pt
                </span>
              ) : (
                <span className="text-[#2F6A4F]">
                  ✓ All Skill Badges cleanly paired ({state.skillBadges} ÷ 2 = {score.skillPoints} pts)
                </span>
              )}
            </div>
          }
        />

        <CounterRow
          label="Special / Lab-Free Bonus"
          rule="Extra event badges, lab-free tracks & manual adjustments · 1 pt each"
          value={state.specialBonus}
          max={20}
          pointsDisplay={`+${score.specialPoints} pts`}
          bgColor="#F2EDFF"
          sliderClass="nb-range-lavender"
          icon={<Zap size={24} strokeWidth={2.75} className="text-[#1E1B18] fill-[#FFE066]" />}
          onChange={(specialBonus) => onChange({ specialBonus })}
        />
      </div>
    </div>
  );
};
