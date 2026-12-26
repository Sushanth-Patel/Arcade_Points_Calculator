import React, { useState } from 'react';
import {
  Link2,
  Sparkles,
  Loader2,
  AlertCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { parseProfileText, type ParsedProfileResult } from '../utils/calculator';
import { fetchPublicProfile, type LiveFetchResult } from '../utils/profileFetcher';
import { KawaiiCloudSticker, KawaiiStarSticker } from './GeometricFigures';

interface ProfileScannerProps {
  profileUrl: string;
  onProfileUrlChange: (url: string) => void;
  onProfileFetched: (profile: LiveFetchResult) => void;
  onApplyManual: (parsed: ParsedProfileResult) => void;
  externalLoading?: boolean;
  externalStatus?: string;
}

export const ProfileScanner: React.FC<ProfileScannerProps> = ({
  profileUrl,
  onProfileUrlChange,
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
    <section>
      <div className="nb-card-lg bg-white p-6 sm:p-10 relative overflow-hidden">
        {/* Cute hand-drawn doodle sticker pair in top-right */}
        <div className="hidden md:flex items-center gap-1 absolute top-6 right-8 pointer-events-none opacity-90">
          <KawaiiStarSticker color="#FF8DA1" size={40} className="-rotate-12" />
          <KawaiiCloudSticker size={60} className="rotate-6" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D6FBEF] text-[#047857] text-[11px] font-extrabold uppercase tracking-wide mb-4">
          <ShieldCheck size={13} strokeWidth={2.5} />
          Read-Only · No Login Required
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#161B26] leading-[1.08] max-w-3xl">
          Calculate your{' '}
          <span className="inline-block px-3 py-0.5 bg-[#FFE066] rounded-2xl">
            Arcade Points
          </span>{' '}
          instantly.
        </h1>

        <p className="mt-3 text-sm sm:text-base font-medium text-[#667085] max-w-2xl">
          Paste your public Google Skills profile URL to view your earned badges, profile photo, points breakdown, and swag tier eligibility.
        </p>

        {/* Live Profile Extractor Form */}
        <form onSubmit={handleExtract} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-3xl">
          <div className="relative flex-1">
            <Link2
              size={18}
              strokeWidth={2.25}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085] pointer-events-none"
            />
            <input
              type="text"
              value={profileUrl}
              onChange={(e) => {
                onProfileUrlChange(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Paste your public Google Skills profile URL"
              aria-label="Public Google Skills profile URL"
              className="nb-input w-full pl-11 pr-4 py-3.5 text-sm font-semibold text-[#161B26] placeholder:text-[#98A2B3]"
            />
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="nb-btn px-7 py-3.5 bg-[#FFE066] text-[#161B26] text-sm sm:text-base whitespace-nowrap"
          >
            {isBusy ? (
              <>
                <Loader2 size={18} strokeWidth={2.5} className="animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <Sparkles size={18} strokeWidth={2.25} />
                Calculate Points
              </>
            )}
          </button>
        </form>

        {/* Live Progress */}
        {isBusy && liveStatus && (
          <div className="mt-4 max-w-3xl rounded-2xl border border-[#161B26]/10 p-3 bg-[#E0F1FF] text-xs sm:text-sm font-bold flex items-center gap-2 animate-pop-in">
            <Loader2 size={16} strokeWidth={2.5} className="animate-spin shrink-0 text-[#1D4ED8]" />
            <span>{liveStatus}</span>
          </div>
        )}

        {/* Error notice */}
        {errorMsg && (
          <div className="mt-4 max-w-3xl rounded-2xl border border-[#FDA4AF] p-3.5 bg-[#FFF1F2] text-xs sm:text-sm font-semibold text-[#9F1239] flex items-start gap-2.5 animate-pop-in">
            <AlertCircle size={18} className="shrink-0 mt-0.5" strokeWidth={2.25} />
            <div className="flex-1">
              <p className="leading-snug">{errorMsg}</p>
              <button
                type="button"
                onClick={() => setShowManual(true)}
                className="mt-1 underline font-bold cursor-pointer"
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
              <X size={16} strokeWidth={2.25} />
            </button>
          </div>
        )}

        <div className="mt-4 flex items-center justify-end max-w-3xl">
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="text-xs font-semibold text-[#667085] underline hover:text-[#161B26] cursor-pointer"
          >
            {showManual ? 'Hide manual input' : 'Manual badge paste'}
          </button>
        </div>

        {showManual && (
          <div className="mt-3 max-w-3xl rounded-2xl border border-[#161B26]/12 p-4 bg-[#F7F8FC] animate-pop-in">
            <textarea
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
              rows={3}
              placeholder="Paste badge titles (one per line) to count & deduplicate..."
              className="nb-input w-full p-3 text-xs font-mono-num text-[#161B26]"
            />
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={handleManualParse}
                className="nb-btn-sm px-4 py-1.5 bg-[#D6FBEF] text-xs"
              >
                Parse Badges
              </button>
              <button
                type="button"
                onClick={() => setShowManual(false)}
                className="nb-btn-sm px-3 py-1.5 bg-white text-xs text-[#475467]"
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
