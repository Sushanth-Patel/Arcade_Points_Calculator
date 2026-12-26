import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Radio, ArrowRight } from 'lucide-react';
import { Header, type ActiveTab } from './components/Header';
import { ProfileScanner } from './components/ProfileScanner';
import { Scoreboard } from './components/Scoreboard';
import { CalculatorControls } from './components/CalculatorControls';
import { FacilitatorPanel } from './components/FacilitatorPanel';
import { GoalPlanner } from './components/GoalPlanner';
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
  type GoalPath,
  type ParsedProfileResult,
} from './utils/calculator';
import {
  formatRelativeDate,
  loadOfficialUpdates,
  type OfficialUpdatesPayload,
} from './utils/officialUpdates';

const STORAGE_KEY_STATE = 'arcadepop_calc_state_v1';
const STORAGE_KEY_CHECKED = 'arcadepop_checked_badges_v1';

const DEFAULT_STATE: CalculatorState = {
  season: '2026',
  games: 18,
  trivia: 10,
  skillBadges: 19,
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
    colors: ['#FFE066', '#7AC4FF', '#6EE7B7', '#FF8DA1', '#C4B5FD'],
  });
}

function loadInitialState(): CalculatorState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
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

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [state, setState] = useState<CalculatorState>(loadInitialState);
  const [checkedIds, setCheckedIds] = useState<string[]>(loadInitialChecked);
  const [toast, setToast] = useState<string | null>(null);
  const [updates, setUpdates] = useState<OfficialUpdatesPayload | null>(null);
  const [updatesLoading, setUpdatesLoading] = useState(false);

  const refreshUpdates = useCallback(async () => {
    setUpdatesLoading(true);
    try {
      const payload = await loadOfficialUpdates();
      if (payload) setUpdates(payload);
    } catch {
      // Keep previous data silently if offline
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
        // Keep bundled fallback silently if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const score = useMemo(() => calculateScore(state), [state]);
  const prevTierRankRef = useRef<number>(TIER_RANK[score.currentTier.id] ?? 0);
  const prevMilestoneRef = useRef<number>(score.highestMilestone?.level ?? 0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  };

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
    const titles: Record<ActiveTab, string> = {
      calculator: `ArcadePop — Google Skills Arcade ${state.season} Points Calculator`,
      tiers: `Swag Tiers & Waterfall Simulator (${state.season}) — ArcadePop`,
      updates: `Official Google Arcade Updates (${state.season}) — ArcadePop`,
      syllabus: `Arcade Badge Catalog & Checklist (${state.season}) — ArcadePop`,
      guide: `Official Rules, Setup Guide & FAQ (${state.season}) — ArcadePop`,
    };
    document.title = titles[activeTab];
  }, [activeTab, state.season]);

  // Celebrate leveling up to a higher tier or milestone!
  useEffect(() => {
    const rank = TIER_RANK[score.currentTier.id] ?? 0;
    const msLevel = score.highestMilestone?.level ?? 0;

    if (rank > prevTierRankRef.current) {
      fireCelebration();
      showToast(`Unlocked ${score.currentTier.name}! (${score.totalPoints} pts)`);
    } else if (msLevel > prevMilestoneRef.current && state.facilitatorMode) {
      fireCelebration();
      showToast(`Facilitator ${score.highestMilestone?.name} unlocked (+${score.highestMilestone?.bonusPoints} bonus pts)!`);
    }

    prevTierRankRef.current = rank;
    prevMilestoneRef.current = msLevel;
  }, [score.currentTier.id, score.currentTier.name, score.highestMilestone, score.totalPoints, state.facilitatorMode]);

  const checkedCounts = useMemo(() => {
    const set = new Set(checkedIds);
    let games = 0;
    let trivia = 0;
    let skillBadges = 0;
    let specialBonus = 0;
    for (const b of BADGE_CATALOG) {
      if (!set.has(b.id)) continue;
      if (b.category === 'game') games++;
      else if (b.category === 'trivia') trivia++;
      else if (b.category === 'skill') skillBadges++;
      else if (b.id === 'sp3' || b.id === 'sp4') specialBonus++;
    }
    return { games, trivia, skillBadges, specialBonus };
  }, [checkedIds]);

  const updateState = (patch: Partial<CalculatorState>) => {
    setState((prev) => ({ ...prev, ...patch }));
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
  };

  const handleApplyParsed = (parsed: ParsedProfileResult) => {
    setState((prev) => ({
      ...prev,
      games: parsed.games,
      trivia: parsed.trivia,
      skillBadges: parsed.skillBadges,
      specialBonus: parsed.specialBonus,
      gearBonus: parsed.detectedGear ? true : prev.gearBonus,
      facilitatorMode: parsed.detectedGear ? true : prev.facilitatorMode,
    }));
    showToast(
      `Imported ${parsed.games} games, ${parsed.trivia} trivia, ${parsed.skillBadges} skill badges!`
    );
  };

  const handleApplyPlan = (path: GoalPath) => {
    setState((prev) => ({
      ...prev,
      games: prev.games + path.addGames,
      trivia: prev.trivia + path.addTrivia,
      skillBadges: prev.skillBadges + path.addSkillBadges,
      facilitatorMode: path.enableFacilitator ? true : prev.facilitatorMode,
      gearBonus: path.enableGear ? true : prev.gearBonus,
    }));
    showToast(`Applied "${path.title}" plan!`);
  };

  const handleToggleBadge = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSyncFromChecklist = () => {
    const hasGear = checkedIds.includes('sp1') || checkedIds.includes('sp2');
    setState((prev) => ({
      ...prev,
      games: checkedCounts.games,
      trivia: checkedCounts.trivia,
      skillBadges: checkedCounts.skillBadges,
      specialBonus: checkedCounts.specialBonus,
      gearBonus: hasGear ? true : prev.gearBonus,
    }));
    setActiveTab('calculator');
    showToast(`Synced ${checkedIds.length} checked badges into the calculator!`);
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
    showToast('Reset badge counts to 0.');
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FloatingBgFigures />

      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        season={state.season}
        onSeasonChange={(season) => updateState({ season })}
        totalPoints={score.totalPoints}
        updatesCount={updates?.announcements.length ?? 0}
      />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-3 sm:px-6 pt-4 pb-6">
        {activeTab === 'calculator' && (
          <div className="animate-pop-in">
            {updates?.announcements?.[0] && (
              <button
                type="button"
                onClick={() => setActiveTab('updates')}
                className="w-full mb-4 nb-card-sm nb-card-hover px-4 py-2.5 bg-[#C9FBE4] flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="nb-sticker px-2 py-0.5 bg-[#FFE066] text-[10px] uppercase inline-flex items-center gap-1 shrink-0">
                    <Radio size={11} strokeWidth={2.75} className="animate-pulse" />
                    Latest Official
                  </span>
                  <span className="font-display text-xs sm:text-sm font-extrabold text-[#1E1B18] truncate">
                    {updates.announcements[0].title}
                  </span>
                  <span className="hidden sm:inline text-[11px] font-bold text-[#4A443D] shrink-0">
                    · {formatRelativeDate(updates.announcements[0].createdAt)}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1E1B18] shrink-0">
                  All Updates
                  <ArrowRight size={13} strokeWidth={2.75} />
                </span>
              </button>
            )}

            <ProfileScanner
              profileUrl={state.profileUrl}
              onProfileUrlChange={(profileUrl) => updateState({ profileUrl })}
              onApplySample={handleApplySample}
              onApplyParsed={handleApplyParsed}
              season={state.season}
              onSeasonChange={(season) => updateState({ season })}
            />

            <Scoreboard
              state={state}
              score={score}
              season={state.season}
              onReset={handleReset}
              onNavigateTiers={() => setActiveTab('tiers')}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7">
                <CalculatorControls
                  state={state}
                  score={score}
                  onChange={updateState}
                  checkedCounts={checkedCounts}
                  onSyncFromChecklist={handleSyncFromChecklist}
                />
              </div>
              <div className="lg:col-span-5">
                <FacilitatorPanel
                  state={state}
                  score={score}
                  onChange={updateState}
                />
              </div>
            </div>

            <GoalPlanner
              state={state}
              score={score}
              season={state.season}
              onApplyPlan={handleApplyPlan}
            />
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
            onSyncToCalculator={handleSyncFromChecklist}
            onClearChecked={() => {
              setCheckedIds([]);
              showToast('Cleared syllabus checklist.');
            }}
          />
        )}

        {activeTab === 'guide' && <GuideFaqView />}
      </main>

      <Footer onTabChange={setActiveTab} />

      {/* Soft Neobrutalist Toast Notification */}
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 nb-card-sm px-4 py-3 bg-[#FFE066] text-[#1E1B18] text-xs sm:text-sm font-extrabold flex items-center gap-2 max-w-sm animate-pop-in"
          role="status"
          aria-live="polite"
        >
          <Sparkles size={16} strokeWidth={2.75} className="shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
