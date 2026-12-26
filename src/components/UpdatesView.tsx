import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Sparkles,
  Calendar,
  Eye,
} from 'lucide-react';
import {
  formatRelativeDate,
  formatShortDate,
  type OfficialUpdatesPayload,
  type UpdateCategory,
} from '../utils/officialUpdates';

interface UpdatesViewProps {
  data: OfficialUpdatesPayload | null;
  loading: boolean;
  onRefresh: () => void;
}

const CAT_COLORS: Record<UpdateCategory | 'All', string> = {
  All: '#FFE066',
  'Swag Drop': '#FF8DA1',
  'Tiers & Rules': '#7AC4FF',
  'Build-a-thon & AI': '#C4B5FD',
  Facilitator: '#6EE7B7',
  Announcement: '#FDBA74',
};

const TIER_PILL_COLORS: Record<string, string> = {
  Trooper: '#CFEAFF',
  Ranger: '#C9FBE4',
  Champion: '#E8E1FF',
  Legend: '#FFF1B3',
};

export const UpdatesView: React.FC<UpdatesViewProps> = ({ data, loading, onRefresh }) => {
  const [filter, setFilter] = useState<UpdateCategory | 'All'>('All');

  const filtered = useMemo(() => {
    const items = data?.announcements ?? [];
    if (filter === 'All') return items;
    return items.filter((item) => item.category === filter);
  }, [data, filter]);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Header Banner */}
      <div className="nb-card-lg p-6 bg-[#FFF6E0] flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="nb-sticker inline-flex items-center gap-1.5 px-3 py-1 bg-[#6EE7B7] text-[11px] uppercase">
              <Radio size={12} strokeWidth={2.75} className="animate-pulse" />
              Auto-Synced Every {data?.syncIntervalHours ?? 6}h
            </span>
            {data?.lastSyncedAt && (
              <span className="nb-sticker px-3 py-1 bg-white text-[11px]">
                Last sync: {formatRelativeDate(data.lastSyncedAt)}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1B18]">
            Official Google Arcade Updates
          </h1>
          <p className="mt-2 text-sm font-medium text-[#4A443D]">
            Automatically pulled from Google’s official{' '}
            <a
              href={data?.sourceUrl ?? 'https://discuss.google.dev/c/172'}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-extrabold text-[#1E1B18]"
            >
              Google Skills Arcade forum feed
            </a>{' '}
            via scheduled GitHub Actions — zero manual edits needed.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="nb-btn px-4 py-2.5 bg-[#FFE066] text-xs sm:text-sm text-[#1E1B18]"
        >
          <RefreshCw size={16} strokeWidth={2.5} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Checking...' : 'Refresh Feed'}
        </button>
      </div>

      {/* Live Official Source Health Strip */}
      {data?.siteChecks && data.siteChecks.length > 0 && (
        <div className="nb-card p-4 bg-white flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#4A443D] mr-1">
            Official Status:
          </span>
          {data.siteChecks.map((site) => (
            <a
              key={site.id}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="nb-pill px-3 py-1 text-xs bg-[#FFFBF0] hover:bg-[#FFF1B3] transition-colors"
            >
              {site.ok ? (
                <CheckCircle2 size={14} strokeWidth={2.75} className="text-[#16A34A]" />
              ) : (
                <AlertTriangle size={14} strokeWidth={2.75} className="text-[#D97706]" />
              )}
              <span>{site.label}</span>
              <ExternalLink size={11} strokeWidth={2.5} className="text-[#70685E]" />
            </a>
          ))}
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CAT_COLORS) as (UpdateCategory | 'All')[]).map((cat) => {
          const active = filter === cat;
          const count =
            cat === 'All'
              ? data?.announcements.length ?? 0
              : data?.announcements.filter((a) => a.category === cat).length ?? 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`nb-btn-sm px-3 py-1.5 text-xs ${
                active ? 'text-[#1E1B18]' : 'bg-white text-[#4A443D]'
              }`}
              style={active ? { backgroundColor: CAT_COLORS[cat] } : undefined}
            >
              <span>{cat}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/80 border border-[#1E1B18] font-mono-num text-[10px]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Announcements Grid */}
      {loading && !data ? (
        <div className="nb-card p-10 text-center bg-white">
          <p className="font-display text-lg font-extrabold">Loading official Google updates…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="nb-card p-10 text-center bg-white">
          <Sparkles size={28} className="mx-auto mb-2 text-[#1E1B18]" strokeWidth={2.5} />
          <p className="font-display text-lg font-extrabold text-[#1E1B18]">
            No updates in “{filter}” right now
          </p>
          <p className="text-xs font-medium text-[#70685E] mt-1">
            Switch to “All” or check back after the next automatic 6-hour sync.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="nb-card nb-card-hover overflow-hidden bg-white flex flex-col justify-between"
            >
              <div>
                {item.imageUrl && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block border-b-[2.5px] border-[#1E1B18] bg-[#FFFBF0] overflow-hidden"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-44 object-cover block"
                    />
                  </a>
                )}

                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                    <span
                      className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full border-2 border-[#1E1B18]"
                      style={{ backgroundColor: CAT_COLORS[item.category] ?? '#FFE066' }}
                    >
                      {item.category}
                    </span>
                    {item.pinned && (
                      <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full bg-[#1E1B18] text-[#FFE066]">
                        Pinned
                      </span>
                    )}
                    {item.tierTags.map((tier) => (
                      <span
                        key={tier}
                        className="px-2 py-0.5 text-[10px] font-extrabold rounded-full border-2 border-[#1E1B18]"
                        style={{ backgroundColor: TIER_PILL_COLORS[tier] ?? '#FFF6E0' }}
                      >
                        {tier}
                      </span>
                    ))}
                  </div>

                  <h2 className="font-display text-lg font-extrabold text-[#1E1B18] leading-snug">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {item.title}
                    </a>
                  </h2>

                  {item.excerpt && (
                    <p className="mt-2 text-xs font-medium text-[#4A443D] leading-relaxed line-clamp-3">
                      {item.excerpt}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t-2 border-dashed border-[#1E1B18]/15 bg-[#FFFDF7] flex items-center justify-between gap-2 text-[11px] font-bold text-[#70685E]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} strokeWidth={2.5} />
                    {formatShortDate(item.createdAt)}
                  </span>
                  {item.views > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Eye size={12} strokeWidth={2.5} />
                      {item.views.toLocaleString()}
                    </span>
                  )}
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-extrabold text-[#1E1B18] hover:underline"
                >
                  Official Post
                  <ExternalLink size={11} strokeWidth={2.75} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
