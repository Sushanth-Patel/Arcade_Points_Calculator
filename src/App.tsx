import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { Header, type ActiveTab } from './components/Header';
import { ProfileScanner } from './components/ProfileScanner';
import { ProfileViewCard, type SavedProfileEntry } from './components/ProfileViewCard';
import { Scoreboard } from './components/Scoreboard';
import { CalculatorControls } from './components/CalculatorControls';
import { FacilitatorPanel } from './components/FacilitatorPanel';
import { BasecampSchedule } from './components/BasecampSchedule';
import { SwagTiersView } from './components/SwagTiersView';
import { UpdatesView } from './components/UpdatesView';
import { SyllabusView } from './components/SyllabusView';
import { GuideFaqView } from './components/GuideFaqView';
import { Footer } from './components/Footer';
import { FloatingBgFigures } from './components/GeometricFigures';
import { BADGE_CATALOG, type SampleProfile } from './data/arcadeData';
import {
  calculateScore,
  type CalculatorState,
  type ParsedProfileResult,
} from './utils/calculator';
import { fetchPublicProfile, type LiveFetchResult } from './utils/profileFetcher';
import {
  loadOfficialUpdates,
  type OfficialUpdatesPayload,
} from './utils/officialUpdates';

const STORAGE_KEY_STATE = 'arcade_calc_state_v2';
const STORAGE_KEY_CHECKED = 'arcade_checked_badges_v2';
const STORAGE_KEY_SAVED = 'arcade_saved_profiles_v1';

const DEFAULT_STATE: CalculatorState = {
  season: '2026',
  games: 18,
  trivia: 10,
  skillBadges: 18,
  specialBonus: 0,
  facilitatorMode: true,
  gearBonus: true,
  profileUrl: '',
};

const TIER_RANK: Record<string, number> = {
  explorer: 0,
  novice: 1,
  trooper: 2,
  ranger: 3,
  champion: 4,
  legend: 5,
};

function fireCelebration() {
  confetti({
    particleCount: 70,
    spread: 68,
    origin: { y: 0.6 },
    colors: ['#FFE066', '#7AC4FF', '#2CE5AC', '#FF8DA1', '#E6A8FF'],
  });
}

function loadInitialState(): CalculatorState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

function loadInitialChecked(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CHECKED);
    if (!raw) return ['g1', 'g2', 't1', 's1', 's2'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedProfiles(): SavedProfileEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [state, setState] = useState<CalculatorState>(loadInitialState);
  const [checkedIds, setCheckedIds] = useState<string[]>(loadInitialChecked);
  const [savedProfiles, setSavedProfiles] = useState<SavedProfileEntry[]>(loadSavedProfiles);
  const [activeProfile, setActiveProfile] = useState<LiveFetchResult | null>(null);
  const [refetching, setRefetching] = useState(false);
  const [refetchStatus, setRefetchStatus] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [updates, setUpdates] = useState<OfficialUpdatesPayload | null>(null);
  const [updatesLoading, setUpdatesLoading] = useState(false);

  const score = useMemo(() => calculateScore(state), [state]);
  const prevTierRankRef = useRef<number>(TIER_RANK[score.currentTier.id] ?? 0);
  const prevMilestoneRef = useRef<number>(score.highestMilestone?.level ?? 0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const refreshUpdates = useCallback(async () => {
    setUpdatesLoading(true);
    try {
      const payload = await loadOfficialUpdates();
      if (payload) setUpdates(payload);
    } catch {
      // Keep current snapshot silently if offline
    } finally {
      setUpdatesLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadOfficialUpdates()
      .then((payload) => {
        if (active && payload) setUpdates(payload);
      })
      .catch(() => {
        // Silent fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHECKED, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(savedProfiles));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedProfiles]);

  useEffect(() => {
    const titles: Record<ActiveTab, string> = {
      calculator: 'Arcade Points Calculator — Google Skills Arcade Tracker',
      tiers: 'Swag Tiers & Waterfall Simulator — Arcade Points Calculator',
      updates: 'Official Updates — Arcade Points Calculator',
      syllabus: 'Badge Syllabus — Arcade Points Calculator',
      guide: 'Guide & FAQ — Arcade Points Calculator',
    };
    document.title = titles[activeTab];
  }, [activeTab]);

  useEffect(() => {
    const rank = TIER_RANK[score.currentTier.id] ?? 0;
    const msLevel = score.highestMilestone?.level ?? 0;

    if (rank > prevTierRankRef.current) {
      fireCelebration();
      showToast(`Unlocked ${score.currentTier.name} (${score.totalPoints} pts)`);
    } else if (msLevel > prevMilestoneRef.current && state.facilitatorMode) {
      fireCelebration();
      showToast(`Facilitator ${score.highestMilestone?.name} unlocked (+${score.highestMilestone?.bonusPoints} pts)`);
    }

    prevTierRankRef.current = rank;
    prevMilestoneRef.current = msLevel;
  }, [score.currentTier.id, score.currentTier.name, score.highestMilestone, score.totalPoints, state.facilitatorMode]);

  const updateState = (patch: Partial<CalculatorState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const applyParsedCounts = (parsed: ParsedProfileResult) => {
    const nextState: CalculatorState = {
      ...state,
      games: parsed.games,
      trivia: parsed.trivia,
      skillBadges: parsed.skillBadges,
      specialBonus: parsed.specialBonus,
      gearBonus: parsed.detectedGear ? true : false,
      facilitatorMode: parsed.detectedGear ? true : false,
    };
    setState(nextState);
    return calculateScore(nextState);
  };

  const handleProfileFetched = (profile: LiveFetchResult) => {
    setActiveProfile(profile);
    const computed = applyParsedCounts(profile);
    setState((prev) => ({ ...prev, profileUrl: profile.normalizedUrl }));
    setSavedProfiles((prev) => {
      const next = [
        {
          url: profile.normalizedUrl,
          name: profile.profileName,
          totalPoints: computed.totalPoints,
          tierName: computed.currentTier.name,
        },
        ...prev.filter((item) => item.url !== profile.normalizedUrl),
      ];
      return next.slice(0, 5);
    });
    showToast(`Loaded ${profile.badges.filter((b) => !b.excluded).length} badges for ${profile.profileName}`);
  };

  const handleSelectSavedProfile = async (url: string) => {
    setRefetching(true);
    setRefetchStatus('Switching profile...');
    try {
      const result = await fetchPublicProfile(url, (msg) => setRefetchStatus(msg));
      handleProfileFetched(result);
    } catch {
      showToast('Could not reload that saved profile right now.');
    } finally {
      setRefetching(false);
      setRefetchStatus('');
    }
  };

  const handleApplyManual = (parsed: ParsedProfileResult) => {
    applyParsedCounts(parsed);
    setActiveProfile({
      ...parsed,
      profileName: 'Pasted Profile',
      memberSince: null,
      league: null,
      avatarUrl: null,
      normalizedUrl: state.profileUrl,
      sourceLabel: 'Manual Paste',
    });
    showToast(`Parsed ${parsed.badges.length} unique badges`);
  };

  const handleApplySample = (sample: SampleProfile) => {
    setState((prev) => ({
      ...prev,
      profileUrl: sample.url,
      games: sample.games,
      trivia: sample.trivia,
      skillBadges: sample.skillBadges,
      specialBonus: sample.specialBonus,
      facilitatorMode: sample.facilitatorMode,
      gearBonus: sample.gearBonus,
    }));
    setActiveProfile(null);
  };

  const handleToggleBadge = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      const set = new Set(next);
      let games = 0;
      let trivia = 0;
      let skillBadges = 0;
      for (const b of BADGE_CATALOG) {
        if (!set.has(b.id)) continue;
        if (b.category === 'game') games++;
        else if (b.category === 'trivia') trivia++;
        else if (b.category === 'skill') skillBadges++;
      }
      const hasGear = set.has('sp1') || set.has('sp2');
      setState((curr) => ({
        ...curr,
        games,
        trivia,
        skillBadges,
        specialBonus: 0,
        gearBonus: hasGear ? true : curr.gearBonus,
      }));
      return next;
    });
  };

  const handleClearChecked = () => {
    setCheckedIds([]);
    setState((curr) => ({
      ...curr,
      games: 0,
      trivia: 0,
      skillBadges: 0,
      specialBonus: 0,
      gearBonus: false,
    }));
    showToast('Checklist cleared and calculator reset.');
  };

  const handleReset = () => {
    setState((prev) => ({
      ...prev,
      games: 0,
      trivia: 0,
      skillBadges: 0,
      specialBonus: 0,
      gearBonus: false,
    }));
    setActiveProfile(null);
    showToast('Reset counts to 0.');
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingBgFigures />

      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        updatesCount={updates?.announcements.length ?? 0}
        avatarUrl={activeProfile?.avatarUrl ?? null}
        profileName={activeProfile?.profileName ?? null}
      />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-3 sm:px-6 pt-3 pb-6">
        {activeTab === 'calculator' && (
          <div className="animate-pop-in space-y-5">
            {activeProfile ? (
              <ProfileViewCard
                profile={activeProfile}
                state={state}
                score={score}
                savedProfiles={savedProfiles}
                onChangeState={updateState}
                onSelectSaved={handleSelectSavedProfile}
                onOpenTiers={() => setActiveTab('tiers')}
                onChangeProfile={() => setActiveProfile(null)}
              />
            ) : (
              <>
                <ProfileScanner
                  profileUrl={state.profileUrl}
                  onProfileUrlChange={(profileUrl) => updateState({ profileUrl })}
                  onApplySample={handleApplySample}
                  onProfileFetched={handleProfileFetched}
                  onApplyManual={handleApplyManual}
                  externalLoading={refetching}
                  externalStatus={refetchStatus}
                />

                {/* Connected manual calculator container */}
                <div className="nb-card-lg bg-white overflow-hidden divide-y divide-[#161B26]/10">
                  <div className="p-5 sm:p-6">
                    <Scoreboard
                      state={state}
                      score={score}
                      season={state.season}
                      onReset={handleReset}
                      onNavigateTiers={() => setActiveTab('tiers')}
                    />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#161B26]/10">
                    <div className="lg:col-span-7 p-5 sm:p-6">
                      <CalculatorControls
                        state={state}
                        score={score}
                        onChange={updateState}
                      />
                    </div>
                    <div className="lg:col-span-5 p-5 sm:p-6 bg-[#FAFBFF]">
                      <FacilitatorPanel
                        state={state}
                        score={score}
                        onChange={updateState}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <BasecampSchedule />
          </div>
        )}

        {activeTab === 'tiers' && (
          <SwagTiersView
            season={state.season}
            onSeasonChange={(season) => updateState({ season })}
            score={score}
            swagDrops={updates?.swagDrops ?? []}
          />
        )}

        {activeTab === 'updates' && (
          <UpdatesView
            data={updates}
            loading={updatesLoading}
            onRefresh={refreshUpdates}
          />
        )}

        {activeTab === 'syllabus' && (
          <SyllabusView
            checkedIds={checkedIds}
            onToggleBadge={handleToggleBadge}
            onClearChecked={handleClearChecked}
          />
        )}

        {activeTab === 'guide' && <GuideFaqView />}
      </main>

      <Footer />

      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 nb-card-sm px-4 py-3 bg-[#FFE066] text-[#161B26] text-xs sm:text-sm font-extrabold flex items-center gap-2 max-w-sm animate-pop-in"
          role="status"
          aria-live="polite"
        >
          <Sparkles size={16} strokeWidth={2.5} className="shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
