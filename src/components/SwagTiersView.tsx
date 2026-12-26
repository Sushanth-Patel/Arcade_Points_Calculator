import React, { useState } from 'react';
import { CheckCircle2, Waves, Sparkles, Lock, ArrowDown, ExternalLink, Radio } from 'lucide-react';
import { OFFICIAL_SWAG_ITEMS, SEASONS, type SeasonId } from '../data/arcadeData';
import type { ScoreBreakdown } from '../utils/calculator';
import type { OfficialAnnouncement } from '../utils/officialUpdates';
import { SwagIllustration } from './GeometricFigures';

interface SwagTiersViewProps {
  season: SeasonId;
  onSeasonChange: (season: SeasonId) => void;
  score: ScoreBreakdown;
  swagDrops?: OfficialAnnouncement[];
}

export const SwagTiersView: React.FC<SwagTiersViewProps> = ({
  season,
  onSeasonChange,
  score,
  swagDrops = [],
}) => {
  const [legendClaimed, setLegendClaimed] = useState(1450);
  const seasonConfig = SEASONS[season];
  const legendCap = 2500;
  const legendFull = legendClaimed >= legendCap;
  const userLegendEligible = score.totalPoints >= (season === '2026' ? 120 : 95);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header Banner */}
      <div className="nb-card-lg p-6 bg-[#FFF6E0] flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <span className="nb-sticker inline-flex items-center gap-1.5 px-3 py-1 bg-[#FF8DA1] text-[11px] uppercase mb-2">
            <Sparkles size={12} strokeWidth={2.75} />
            Prize Counter Roadmap
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1B18]">
            {seasonConfig.label} Swag Tiers
          </h1>
          <p className="mt-2 text-sm font-medium text-[#4A443D]">{seasonConfig.note}</p>
        </div>

        <div className="flex items-center p-1.5 bg-white border-[2.5px] border-[#1E1B18] rounded-2xl shadow-[3px_3px_0px_#1E1B18] gap-1">
          {(['2026', '2025'] as SeasonId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onSeasonChange(id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                season === id ? 'bg-[#FFE066] border-2 border-[#1E1B18] text-[#1E1B18]' : 'text-[#4A443D] hover:bg-[#FFF6E0]'
              }`}
            >
              {id} Rules
            </button>
          ))}
        </div>
      </div>

      {/* Tier Cards Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${season === '2026' ? 'lg:grid-cols-4' : 'lg:grid-cols-5'} gap-4`}>
        {seasonConfig.tiers.map((tier) => {
          const unlocked = score.totalPoints >= tier.minPoints;
          const isCurrent = score.currentTier.id === tier.id;
          return (
            <div
              key={tier.id}
              className={`nb-card nb-card-hover p-4 flex flex-col justify-between relative ${
                isCurrent ? 'ring-4 ring-[#1E1B18]/15' : ''
              }`}
              style={{ backgroundColor: unlocked ? tier.softColor : '#FFFFFF' }}
            >
              {isCurrent && (
                <div className="absolute -top-3 right-3 nb-sticker px-2.5 py-0.5 bg-[#1E1B18] text-[#FFE066] text-[10px] uppercase rotate-2">
                  YOU ARE HERE
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="nb-sticker px-2.5 py-0.5 text-[11px] font-mono-num"
                    style={{ backgroundColor: tier.color }}
                  >
                    {tier.stickerText}
                  </span>
                  {unlocked ? (
                    <CheckCircle2 size={20} strokeWidth={2.75} className="text-[#1E1B18]" />
                  ) : (
                    <Lock size={18} strokeWidth={2.5} className="text-[#70685E]" />
                  )}
                </div>

                {/* Official Google Skills Arcade swag preview via jsDelivr */}
                <div
                  className="rounded-2xl border-2 border-[#1E1B18] overflow-hidden mb-3 shadow-[2px_2px_0px_#1E1B18] p-2 flex items-center justify-center"
                  style={{ backgroundColor: tier.softColor }}
                >
                  {tier.swagImage ? (
                    <img
                      src={tier.swagImage}
                      alt={`${tier.name} swag items: ${tier.swagItems.join(', ')}`}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-contain block"
                    />
                  ) : (
                    <SwagIllustration tier={tier.id} className="w-full h-28" />
                  )}
                </div>

                <h2 className="font-display text-lg font-extrabold text-[#1E1B18] leading-tight">
                  {tier.name}
                </h2>
                <p className="text-xs font-medium text-[#4A443D] mt-1">{tier.tagline}</p>

                {tier.cap && (
                  <div className="mt-2 inline-block px-2 py-0.5 rounded-lg bg-[#FFE066] border-2 border-[#1E1B18] text-[10px] font-extrabold uppercase">
                    Official Cap: {tier.cap.toLocaleString()} players
                  </div>
                )}

                <ul className="mt-3 space-y-1.5">
                  {tier.swagItems.map((item) => (
                    <li key={item} className="flex items-center gap-1.5 text-xs font-bold text-[#1E1B18]">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-[#1E1B18] shrink-0"
                        style={{ backgroundColor: tier.color }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t-2 border-dashed border-[#1E1B18]/25 text-xs font-extrabold">
                {unlocked ? (
                  <span className="text-[#166534]">✓ Unlocked at {tier.minPoints} pts</span>
                ) : (
                  <span className="text-[#4A443D]">
                    Need {tier.minPoints - score.totalPoints} more pts
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive 2026 Waterfall System Simulator */}
      <div className="nb-card p-5 sm:p-6 bg-[#CFEAFF]">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-center justify-center shrink-0">
            <Waves size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B18]">
              Waterfall System Simulator
            </h2>
            <p className="text-xs font-semibold text-[#4A443D]">
              {seasonConfig.waterfallNote}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 nb-card-sm p-4 bg-white">
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="legend-claims" className="font-display text-sm font-extrabold">
                Simulated Legend Redemptions Claimed
              </label>
              <span className="nb-pill px-3 py-0.5 bg-[#FFE066] font-mono-num text-xs font-extrabold">
                {legendClaimed.toLocaleString()} / {legendCap.toLocaleString()}
              </span>
            </div>
            <input
              id="legend-claims"
              type="range"
              min={0}
              max={legendCap + 300}
              step={50}
              value={legendClaimed}
              onChange={(e) => setLegendClaimed(Number(e.target.value))}
              className="nb-range nb-range-blue"
            />
            <div className="flex justify-between text-[11px] font-bold text-[#70685E] mt-1.5">
              <span>0 (Just Opened)</span>
              <span>2,500 Cap</span>
              <span>2,800 (Overflow!)</span>
            </div>
          </div>

          <div className="lg:col-span-5 nb-card-sm p-4 bg-[#FFFDF7]">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase text-[#4A443D] mb-2">
              <span>Your Score: {score.totalPoints} pts</span>
              <span
                className="px-2 py-0.5 rounded-full border-2 border-[#1E1B18]"
                style={{ backgroundColor: legendFull ? '#FF8DA1' : '#6EE7B7' }}
              >
                {legendFull ? 'Legend FULL' : `${legendCap - legendClaimed} spots left`}
              </span>
            </div>

            {userLegendEligible ? (
              legendFull ? (
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#1E1B18]">
                  <div className="p-1.5 rounded-xl bg-[#C4B5FD] border-2 border-[#1E1B18]">
                    <ArrowDown size={16} strokeWidth={3} />
                  </div>
                  <span>
                    Waterfalls safely to <strong>Arcade Champion</strong> — your effort still unlocks top hoodies & gear!
                  </span>
                </div>
              ) : (
                <p className="text-sm font-extrabold text-[#166534]">
                  🎉 Spots still open! Redeem early to lock in your Arcade Legend reward bundle.
                </p>
              )
            ) : (
              <p className="text-sm font-bold text-[#4A443D]">
                You are currently at <strong>{score.currentTier.name}</strong>. Waterfall overflow primarily impacts capped Legend claimers first.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Individual Official Swag Item Catalog (via jsDelivr) */}
      <section className="nb-card p-5 sm:p-6 bg-white">
        <div className="mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B18]">
            Official Swag Items Gallery
          </h2>
          <p className="text-xs font-medium text-[#70685E]">
            Individual items hosted on jsDelivr CDN
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {OFFICIAL_SWAG_ITEMS.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border-2 border-[#1E1B18] bg-[#FFFDF7] overflow-hidden shadow-[2.5px_2.5px_0px_#1E1B18] flex flex-col justify-between"
            >
              <div className="bg-[#FFF6E0] p-3 flex items-center justify-center border-b-2 border-[#1E1B18]">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-28 object-contain block"
                />
              </div>
              <div className="p-2.5 text-center">
                <div className="font-display text-xs font-extrabold text-[#1E1B18] leading-snug">
                  {item.name}
                </div>
                <div className="text-[10px] font-bold text-[#70685E] mt-0.5">
                  {item.tier}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Auto-Synced Official Swag Drops from Google Developer Forums */}
      {swagDrops.length > 0 && (
        <section className="nb-card p-5 sm:p-6 bg-[#FFF6E0]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <span className="nb-sticker inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#6EE7B7] text-[10px] uppercase mb-1.5">
                <Radio size={11} strokeWidth={2.75} className="animate-pulse" />
                Live from discuss.google.dev
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B18]">
                Latest Official Swag Drops
              </h2>
            </div>
            <span className="text-xs font-bold text-[#70685E]">
              Auto-updates whenever Google posts a new Swag Drop
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {swagDrops.slice(0, 6).map((drop) => (
              <a
                key={drop.id}
                href={drop.url}
                target="_blank"
                rel="noopener noreferrer"
                className="nb-card-sm nb-card-hover overflow-hidden bg-white flex flex-col justify-between"
              >
                {drop.imageUrl && (
                  <div className="border-b-2 border-[#1E1B18] bg-[#FFFDF7]">
                    <img
                      src={drop.imageUrl}
                      alt={drop.title}
                      loading="lazy"
                      className="w-full h-40 object-cover block"
                    />
                  </div>
                )}
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-extrabold text-[#1E1B18] truncate">
                      {drop.title.replace(/^Swag Drop:\s*/i, '')}
                    </div>
                    {drop.tierTags.length > 0 && (
                      <div className="text-[11px] font-bold text-[#70685E]">
                        {drop.tierTags.join(' · ')}
                      </div>
                    )}
                  </div>
                  <ExternalLink size={14} strokeWidth={2.5} className="shrink-0 text-[#1E1B18]" />
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Season Comparison Table */}
      <div className="nb-card p-5 sm:p-6 bg-white overflow-x-auto">
        <h2 className="font-display text-xl font-extrabold text-[#1E1B18] mb-3">
          2025 vs 2026 Tier Thresholds Comparison
        </h2>
        <table className="w-full text-left border-collapse min-w-[460px]">
          <thead>
            <tr className="border-b-[2.5px] border-[#1E1B18] text-xs font-extrabold uppercase text-[#4A443D]">
              <th className="py-2.5 pr-4">Tier</th>
              <th className="py-2.5 px-4">2025 Season</th>
              <th className="py-2.5 px-4">2026 Season</th>
              <th className="py-2.5 pl-4">Change</th>
            </tr>
          </thead>
          <tbody className="text-sm font-bold">
            {[
              { name: 'Novice', y25: '25 pts', y26: 'Retired', diff: 'Removed', bg: '#FFE5C7' },
              { name: 'Trooper', y25: '45 pts', y26: '50 pts', diff: '+5 pts', bg: '#CFEAFF' },
              { name: 'Ranger', y25: '65 pts', y26: '75 pts', diff: '+10 pts', bg: '#C9FBE4' },
              { name: 'Champion', y25: '75 pts', y26: '95 pts', diff: '+20 pts', bg: '#E8E1FF' },
              { name: 'Legend', y25: '95+ pts', y26: '120+ pts', diff: '+25 pts (Cap 2.5k)', bg: '#FFF1B3' },
            ].map((row) => (
              <tr key={row.name} className="border-b-2 border-[#1E1B18]/15">
                <td className="py-3 pr-4">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full border-2 border-[#1E1B18] text-xs font-extrabold"
                    style={{ backgroundColor: row.bg }}
                  >
                    {row.name}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono-num">{row.y25}</td>
                <td className="py-3 px-4 font-mono-num">{row.y26}</td>
                <td className="py-3 pl-4 text-xs font-extrabold text-[#4A443D]">{row.diff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
