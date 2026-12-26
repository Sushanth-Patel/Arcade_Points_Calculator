import React, { useState } from 'react';
import {
  Link2,
  Sparkles,
  Loader2,
  AlertCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SAMPLE_PROFILES, type SampleProfile } from '../data/arcadeData';
import { parseProfileText, type ParsedProfileResult } from '../utils/calculator';
import { fetchPublicProfile, type LiveFetchResult } from '../utils/profileFetcher';
import { KawaiiCloudSticker, KawaiiStarSticker } from './GeometricFigures';

interface ProfileScannerProps {
  profileUrl: string;
  onProfileUrlChange: (url: string) => void;
  onApplySample: (sample: SampleProfile) => void;
  onProfileFetched: (profile: LiveFetchResult) => void;
  onApplyManual: (parsed: ParsedProfileResult) => void;
  externalLoading?: boolean;
  externalStatus?: string;
}

export const ProfileScanner: React.FC<ProfileScannerProps> = ({
  profileUrl,
  onProfileUrlChange,
  onApplySample,
  onProfileFetched,
  onApplyManual,
  externalLoading = false,
  externalStatus = '',
}) => {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [rawPaste, setRawPaste] = useState('');

  const isBusy = loading || externalLoading;
  const liveStatus = loading ? statusMsg : externalStatus;

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    setStatusMsg('Connecting to your public Google Skills profile...');

    try {
      const result = await fetchPublicProfile(profileUrl, (msg) => setStatusMsg(msg));
      onProfileUrlChange(result.normalizedUrl);
      onProfileFetched(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch public profile.');
    } finally {
      setLoading(false);
      setStatusMsg('');
    }
  };

  const handleManualParse = () => {
    const parsed = parseProfileText(rawPaste);
    if (parsed.games + parsed.trivia + parsed.skillBadges + parsed.specialBonus > 0 || parsed.detectedGear) {
      onApplyManual(parsed);
      setShowManual(false);
      setRawPaste('');
      setErrorMsg(null);
    } else {
      setErrorMsg('No badge titles found in pasted text. Paste your earned badge names and try again.');
    }
  };

  return (
    <section className="mb-6">
      <div className="nb-card-lg bg-[#FFF6E0] p-5 sm:p-8 relative overflow-hidden">
        {/* Cute hand-drawn doodle sticker pair in top-right */}
        <div className="hidden md:flex items-center gap-1 absolute top-5 right-6 pointer-events-none">
          <KawaiiStarSticker color="#FF8DA1" size={44} className="-rotate-12" />
          <KawaiiCloudSticker size={66} className="rotate-6" />
        </div>

        <div className="inline-flex items-center gap-1.5 nb-sticker px-3 py-1 bg-[#6EE7B7] text-[11px] uppercase mb-3">
          <ShieldCheck size={13} strokeWidth={2.5} />
          Read-Only · Auto-Syncs Badges
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1E1B18] leading-[1.06] max-w-3xl">
          Calculate your{' '}
          <span className="inline-block px-2.5 py-0.5 bg-[#7AC4FF] border-[2.5px] border-[#1E1B18] rounded-2xl shadow-[3px_3px_0px_#1E1B18] -rotate-1">
            Arcade Points
          </span>{' '}
          instantly.
        </h1>

        <p className="mt-3 text-sm sm:text-base font-medium text-[#4A443D] max-w-2xl">
          Paste your public Google Skills profile URL to automatically sync your badges, filter duplicates, and view your full profile breakdown.
        </p>

        {/* Live Profile Extractor Form */}
        <form onSubmit={handleExtract} className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2
              size={18}
              strokeWidth={2.5}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A443D] pointer-events-none"
            />
            <input
              type="text"
              value={profileUrl}
              onChange={(e) => {
                onProfileUrlChange(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="https://www.skills.google/public_profiles/xxxxxxxx-..."
              aria-label="Public Google Skills profile URL"
              className="nb-input w-full pl-11 pr-4 py-3.5 text-sm font-semibold text-[#1E1B18] placeholder:text-[#8A8175]"
            />
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="nb-btn px-6 py-3.5 bg-[#FFE066] text-[#1E1B18] text-sm sm:text-base whitespace-nowrap"
          >
            {isBusy ? (
              <>
                <Loader2 size={18} strokeWidth={2.75} className="animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <Sparkles size={18} strokeWidth={2.5} />
                Calculate Points
              </>
            )}
          </button>
        </form>

        {/* Live Progress */}
        {isBusy && liveStatus && (
          <div className="mt-3 nb-card-sm p-3 bg-[#CFEAFF] text-xs sm:text-sm font-bold flex items-center gap-2 animate-pop-in">
            <Loader2 size={16} strokeWidth={2.75} className="animate-spin shrink-0" />
            <span>{liveStatus}</span>
          </div>
        )}

        {/* Error notice */}
        {errorMsg && (
          <div className="mt-3 nb-card-sm p-3.5 bg-[#FFD6DE] text-xs sm:text-sm font-semibold flex items-start gap-2.5 animate-pop-in">
            <AlertCircle size={18} className="shrink-0 mt-0.5" strokeWidth={2.5} />
            <div className="flex-1">
              <p className="leading-snug">{errorMsg}</p>
              <button
                type="button"
                onClick={() => setShowManual(true)}
                className="mt-1 underline font-extrabold cursor-pointer"
              >
                Or paste badge list manually
              </button>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="p-0.5 hover:opacity-70 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* Quick Sample Presets + subtle manual toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#4A443D]">
              Presets:
            </span>
            {SAMPLE_PROFILES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  onApplySample(sample);
                  setErrorMsg(null);
                }}
                className="nb-btn-sm px-2.5 py-1 text-xs bg-white hover:bg-[#FFFDF7] text-[#1E1B18]"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border-2 border-[#1E1B18]"
                  style={{ backgroundColor: sample.accent }}
                />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="text-xs font-bold text-[#4A443D] underline hover:text-[#1E1B18] cursor-pointer"
          >
            {showManual ? 'Hide manual input' : 'Manual badge paste'}
          </button>
        </div>

        {/* Optional tucked manual input */}
        {showManual && (
          <div className="mt-4 nb-card p-4 bg-white animate-pop-in">
            <textarea
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
              rows={3}
              placeholder="Paste badge titles (one per line) to count & deduplicate..."
              className="nb-input w-full p-3 text-xs font-mono-num text-[#1E1B18]"
            />
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={handleManualParse}
                className="nb-btn-sm px-4 py-1.5 bg-[#6EE7B7] text-xs"
              >
                Parse Badges
              </button>
              <button
                type="button"
                onClick={() => setShowManual(false)}
                className="nb-btn-sm px-3 py-1.5 bg-white text-xs text-[#4A443D]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
