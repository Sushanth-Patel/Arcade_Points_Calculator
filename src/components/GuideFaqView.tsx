import React, { useState } from 'react';
import { ChevronDown, Globe, Link2, Calculator, Clock, Award } from 'lucide-react';
import { FACILITATOR_MILESTONES, FAQ_ITEMS } from '../data/arcadeData';

export const GuideFaqView: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header */}
      <div className="nb-card-lg p-6 bg-[#E8E1FF]">
        <span className="nb-sticker inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFE066] text-[11px] uppercase mb-2">
          Quick Reference
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1B18]">
          Rules, Setup Guide & FAQ
        </h1>
        <p className="mt-2 text-sm font-medium text-[#4A443D] max-w-2xl">
          Everything you need to make your Google Cloud Skills Boost profile public, double-check every scoring formula, and verify Facilitator milestone bonuses.
        </p>
      </div>

      {/* 3-Step Setup Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            step: '01',
            title: 'Make Profile Public',
            text: 'Sign in to Google Cloud Skills Boost → Profile Settings → toggle Share Profile to Public.',
            bg: '#CFEAFF',
            icon: <Globe size={20} strokeWidth={2.5} />,
          },
          {
            step: '02',
            title: 'Paste Public Profile URL',
            text: 'Copy your skills.google/public_profiles/... or cloudskillsboost.google/public_profiles/... URL into the calculator.',
            bg: '#FFD6DE',
            icon: <Link2 size={20} strokeWidth={2.5} />,
          },
          {
            step: '03',
            title: 'Auto-Count & Plan Swag',
            text: 'Earned badges, duplicates, Facilitator milestones, and your full profile view load automatically.',
            bg: '#C9FBE4',
            icon: <Calculator size={20} strokeWidth={2.5} />,
          },
        ].map((item) => (
          <div key={item.step} className="nb-card-sm p-5" style={{ backgroundColor: item.bg }}>
            <div className="flex items-center justify-between mb-3">
              <span className="nb-sticker px-2.5 py-0.5 bg-white font-mono-num text-xs">
                STEP {item.step}
              </span>
              <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-center">
                {item.icon}
              </div>
            </div>
            <h2 className="font-display text-lg font-extrabold text-[#1E1B18]">{item.title}</h2>
            <p className="text-xs font-semibold text-[#4A443D] mt-1 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>

      {/* Scoring Formula + Milestone Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 nb-card p-5 bg-[#FFF6E0]">
          <h2 className="font-display text-xl font-extrabold text-[#1E1B18] mb-3 flex items-center gap-2">
            <Calculator size={20} strokeWidth={2.5} />
            Official Formula Sheet
          </h2>
          <div className="nb-card-sm p-4 bg-white font-mono-num text-xs sm:text-sm font-bold leading-relaxed space-y-1.5">
            <div>Game Points   = Games × 1</div>
            <div>Trivia Points = Trivia × 1</div>
            <div>Skill Points  = Skill Badges × 0.5</div>
            <div>Facilitator   = Highest Milestone Bonus</div>
            <div>GEAR Extra    = +10 (requires M1+)</div>
            <div className="pt-2 border-t-2 border-dashed border-[#1E1B18]/30 font-extrabold text-[#1E1B18]">
              TOTAL = Base + Milestone + GEAR + Special
            </div>
          </div>
          <div className="mt-3 flex items-start gap-2 text-xs font-semibold text-[#4A443D]">
            <Clock size={16} strokeWidth={2.5} className="shrink-0 mt-0.5" />
            <span>
              <strong>Sync Latency Tip:</strong> Newly completed labs take 10 min – 2 hrs to show up on your public profile.
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 nb-card p-5 bg-white overflow-x-auto">
          <h2 className="font-display text-xl font-extrabold text-[#1E1B18] mb-3 flex items-center gap-2">
            <Award size={20} strokeWidth={2.5} />
            Facilitator Milestone Bonus Table
          </h2>
          <table className="w-full text-left border-collapse min-w-[380px]">
            <thead>
              <tr className="border-b-[2.5px] border-[#1E1B18] text-xs font-extrabold uppercase text-[#4A443D]">
                <th className="py-2 pr-3">Milestone</th>
                <th className="py-2 px-3">Games</th>
                <th className="py-2 px-3">Skill Badges</th>
                <th className="py-2 pl-3">Bonus (Max Only)</th>
              </tr>
            </thead>
            <tbody className="text-sm font-bold">
              {FACILITATOR_MILESTONES.map((m) => (
                <tr key={m.id} className="border-b-2 border-[#1E1B18]/15">
                  <td className="py-2.5 pr-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full border-2 border-[#1E1B18] text-xs font-extrabold"
                      style={{ backgroundColor: m.softColor }}
                    >
                      {m.name}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono-num">{m.requiredGames}</td>
                  <td className="py-2.5 px-3 font-mono-num">{m.requiredSkillBadges}</td>
                  <td className="py-2.5 pl-3">
                    <span className="px-2 py-0.5 rounded-lg border-2 border-[#1E1B18] bg-[#FFE066] font-mono-num text-xs font-extrabold">
                      +{m.bonusPoints} pts
                    </span>
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-3">
                  <span className="px-2.5 py-0.5 rounded-full border-2 border-[#1E1B18] bg-[#FFD6DE] text-xs font-extrabold">
                    GEAR AI Agent
                  </span>
                </td>
                <td className="py-2.5 px-3 text-xs font-semibold text-[#4A443D]" colSpan={2}>
                  Milestone 1+ & verified Vertex AI Agent
                </td>
                <td className="py-2.5 pl-3">
                  <span className="px-2 py-0.5 rounded-lg border-2 border-[#1E1B18] bg-[#FF8DA1] font-mono-num text-xs font-extrabold">
                    +10 extra
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Essential Rules & Why Some Badges Don't Count */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            title: '1. Public Profile Activation',
            body: 'Set your Google Skills profile to Public under Profile Settings → Share Profile so your earned badges can be read accurately.',
            bg: '#E0F1FF',
          },
          {
            title: '2. Badge Sync Latency (10m – 2h)',
            body: 'Newly completed labs can take 10 minutes to 2 hours to appear on your public profile. If a badge is missing, wait briefly and re-calculate.',
            bg: '#FFF4C2',
          },
          {
            title: '3. Duplicate Badge Filtering',
            body: 'Repeating the same Game, Trivia, or Skill Badge never awards extra points. Duplicates and badges earned before 2026 are filtered automatically.',
            bg: '#D6FBEF',
          },
          {
            title: '4. Read-Only Privacy & Security',
            body: 'No passwords, logins, or tokens are ever requested. Your saved profile URLs stay strictly in your own browser storage.',
            bg: '#F4E4FF',
          },
        ].map((card) => (
          <div key={card.title} className="nb-card-sm p-4" style={{ backgroundColor: card.bg }}>
            <h3 className="font-display text-sm font-extrabold text-[#161B26]">{card.title}</h3>
            <p className="text-xs font-medium text-[#475467] mt-1 leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>

      {/* Accordion FAQ */}
      <div className="nb-card p-5 sm:p-6 bg-white">
        <h2 className="font-display text-2xl font-extrabold text-[#1E1B18] mb-4">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border-[2.5px] border-[#1E1B18] overflow-hidden transition-colors ${
                  isOpen ? 'bg-[#FFF6E0] shadow-[3px_3px_0px_#1E1B18]' : 'bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-sm sm:text-base font-extrabold text-[#1E1B18]">
                    {item.q}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-xl border-2 border-[#1E1B18] bg-[#FFE066] flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    <ChevronDown size={17} strokeWidth={2.75} />
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm font-medium text-[#4A443D] leading-relaxed border-t-2 border-dashed border-[#1E1B18]/20 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
