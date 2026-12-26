import {
  EXPLORER_TIER,
  FACILITATOR_MILESTONES,
  GEAR_BONUS_POINTS,
  SEASONS,
  type FacilitatorMilestone,
  type SeasonId,
  type SwagTier,
} from '../data/arcadeData';

export interface CalculatorState {
  season: SeasonId;
  games: number;
  trivia: number;
  skillBadges: number;
  specialBonus: number;
  facilitatorMode: boolean;
  gearBonus: boolean;
  profileUrl: string;
}

export interface ScoreBreakdown {
  gamePoints: number;
  triviaPoints: number;
  skillPoints: number;
  unpairedSkillBadge: boolean;
  specialPoints: number;
  baseArcadePoints: number;
  highestMilestone: FacilitatorMilestone | null;
  nextMilestone: FacilitatorMilestone | null;
  milestoneBonusPoints: number;
  gearEligible: boolean;
  gearBonusPoints: number;
  totalPoints: number;
  currentTier: SwagTier;
  nextTier: SwagTier | null;
  pointsToNextTier: number;
  overallProgressPct: number;
  tierSegmentPct: number;
  maxThreshold: number;
}

export function formatPts(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * Official Google Skills Arcade scoring:
 * - Game Badge: 1.0 pt each
 * - Trivia Badge: 1.0 pt each
 * - Skill Badge: 0.5 pt each (2 skill badges = 1.0 pt)
 * - Facilitator Milestone: highest unlocked non-stacking bonus (+5 / +15 / +25 / +35)
 * - Bonus Quest (GEAR AI Agent): +10 pts (when enabled)
 */
export function calculateScore(state: CalculatorState): ScoreBreakdown {
  const games = Math.max(0, Math.floor(state.games));
  const trivia = Math.max(0, Math.floor(state.trivia));
  const skillBadges = Math.max(0, Math.floor(state.skillBadges));
  const specialPoints = Math.max(0, Math.floor(state.specialBonus));

  const gamePoints = games;
  const triviaPoints = trivia;
  const skillPoints = Math.round(skillBadges * 0.5 * 10) / 10;
  const unpairedSkillBadge = skillBadges % 2 === 1;
  const baseArcadePoints = Math.round((gamePoints + triviaPoints + skillPoints + specialPoints) * 10) / 10;

  let highestMilestone: FacilitatorMilestone | null = null;
  let nextMilestone: FacilitatorMilestone | null = null;

  if (state.facilitatorMode) {
    for (const m of FACILITATOR_MILESTONES) {
      if (games >= m.requiredGames && skillBadges >= m.requiredSkillBadges) {
        highestMilestone = m;
      } else if (!nextMilestone) {
        nextMilestone = m;
      }
    }
  }

  const milestoneBonusPoints = state.facilitatorMode && highestMilestone ? highestMilestone.bonusPoints : 0;
  const gearEligible = state.facilitatorMode && highestMilestone !== null;
  const gearBonusPoints = state.gearBonus ? GEAR_BONUS_POINTS : 0;

  const totalPoints = Math.round((baseArcadePoints + milestoneBonusPoints + gearBonusPoints) * 10) / 10;

  const seasonConfig = SEASONS[state.season];
  const tiers = seasonConfig.tiers;
  const maxThreshold = tiers[tiers.length - 1].minPoints;

  let currentTier: SwagTier = EXPLORER_TIER;
  let nextTier: SwagTier | null = tiers[0];

  for (let i = 0; i < tiers.length; i++) {
    if (totalPoints >= tiers[i].minPoints) {
      currentTier = tiers[i];
      nextTier = tiers[i + 1] ?? null;
    }
  }

  const pointsToNextTier = nextTier
    ? Math.max(0, Math.round((nextTier.minPoints - totalPoints) * 10) / 10)
    : 0;
  const overallProgressPct = Math.min(100, (totalPoints / maxThreshold) * 100);

  let tierSegmentPct = 100;
  if (nextTier) {
    const start = currentTier.id === 'explorer' ? 0 : currentTier.minPoints;
    const span = nextTier.minPoints - start;
    tierSegmentPct = span > 0 ? Math.min(100, Math.max(0, ((totalPoints - start) / span) * 100)) : 0;
  }

  return {
    gamePoints,
    triviaPoints,
    skillPoints,
    unpairedSkillBadge,
    specialPoints,
    baseArcadePoints,
    highestMilestone,
    nextMilestone,
    milestoneBonusPoints,
    gearEligible,
    gearBonusPoints,
    totalPoints,
    currentTier,
    nextTier,
    pointsToNextTier,
    overallProgressPct,
    tierSegmentPct,
    maxThreshold,
  };
}

export interface GoalPath {
  id: string;
  title: string;
  subtitle: string;
  badgeLabel: string;
  color: string;
  addGames: number;
  addTrivia: number;
  addSkillBadges: number;
  enableFacilitator: boolean;
  enableGear: boolean;
  resultingPoints: number;
}

export function buildGoalPaths(state: CalculatorState, targetTier: SwagTier): GoalPath[] {
  const current = calculateScore(state);
  const gap = Math.ceil(targetTier.minPoints - current.totalPoints);
  if (gap <= 0) return [];

  const paths: GoalPath[] = [];

  const fastTrivia = Math.min(gap, 6);
  const fastGames = Math.max(0, gap - fastTrivia);
  paths.push({
    id: 'fast-sprint',
    title: 'Fast Sprint (Games + Trivia)',
    subtitle: 'Quickest points per hour since every Game & Trivia badge is 1 full pt.',
    badgeLabel: 'FASTEST',
    color: '#FF8DA1',
    addGames: fastGames,
    addTrivia: fastTrivia,
    addSkillBadges: 0,
    enableFacilitator: state.facilitatorMode,
    enableGear: state.gearBonus,
    resultingPoints: Math.round((current.totalPoints + fastGames + fastTrivia) * 10) / 10,
  });

  const pairOffset = current.unpairedSkillBadge ? 1 : 0;
  const targetSkillPts = Math.ceil(gap * 0.4);
  const balSkills = Math.max(0, targetSkillPts * 2 - pairOffset);
  const remainingAfterSkill = Math.max(0, gap - targetSkillPts);
  const balTrivia = Math.min(remainingAfterSkill, Math.ceil(remainingAfterSkill * 0.35));
  const balGames = Math.max(0, remainingAfterSkill - balTrivia);
  const simBalanced = calculateScore({
    ...state,
    games: state.games + balGames,
    trivia: state.trivia + balTrivia,
    skillBadges: state.skillBadges + balSkills,
  });
  paths.push({
    id: 'balanced',
    title: 'Balanced Builder Mix',
    subtitle: 'Spreads effort evenly across Games, Trivia quizzes, and Skill Badges.',
    badgeLabel: 'BALANCED',
    color: '#7AC4FF',
    addGames: balGames,
    addTrivia: balTrivia,
    addSkillBadges: balSkills,
    enableFacilitator: state.facilitatorMode,
    enableGear: state.gearBonus,
    resultingPoints: simBalanced.totalPoints,
  });

  const milestoneCandidate = FACILITATOR_MILESTONES.find(
    (m) => m.requiredGames > state.games || m.requiredSkillBadges > state.skillBadges
  );

  if (milestoneCandidate) {
    const needGames = Math.max(0, milestoneCandidate.requiredGames - state.games);
    const needSkills = Math.max(0, milestoneCandidate.requiredSkillBadges - state.skillBadges);
    const simState: CalculatorState = {
      ...state,
      facilitatorMode: true,
      gearBonus: true,
      games: state.games + needGames,
      skillBadges: state.skillBadges + needSkills,
    };
    const simMilestone = calculateScore(simState);
    const extraGames = Math.max(0, Math.ceil(targetTier.minPoints - simMilestone.totalPoints));
    const finalSim = calculateScore({ ...simState, games: simState.games + extraGames });
    paths.push({
      id: 'facilitator-jump',
      title: `Unlock ${milestoneCandidate.name} Bonus`,
      subtitle: `Adds +${milestoneCandidate.bonusPoints} bonus pts${!state.gearBonus ? ' + 10 GEAR' : ''} toward ${targetTier.name}.`,
      badgeLabel: 'MAX VALUE',
      color: '#FFE066',
      addGames: needGames + extraGames,
      addTrivia: 0,
      addSkillBadges: needSkills,
      enableFacilitator: true,
      enableGear: true,
      resultingPoints: finalSim.totalPoints,
    });
  }

  return paths;
}

export type ParsedBadgeCategory = 'game' | 'trivia' | 'skill' | 'special' | 'gear';

export interface ParsedBadgeItem {
  title: string;
  category: ParsedBadgeCategory;
  pointsValue: number;
  pointsLabel: string;
  earnedDate?: string | null;
  imageUrl?: string | null;
  verifyUrl?: string | null;
  excluded?: boolean;
  excludeReason?: string;
}

export interface ParsedProfileResult {
  games: number;
  trivia: number;
  skillBadges: number;
  specialBonus: number;
  duplicatesRemoved: number;
  excludedCount: number;
  detectedGear: boolean;
  detectedTitles: string[];
  badges: ParsedBadgeItem[];
  rawMatchesCount: number;
}

export function isValidSkillsBoostUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const hostOk =
      parsed.hostname.includes('cloudskillsboost.google') ||
      parsed.hostname.includes('qwiklabs.com') ||
      parsed.hostname.includes('skills.google');
    return hostOk && parsed.pathname.includes('public_profiles');
  } catch {
    return false;
  }
}

export function classifyBadgeTitle(title: string): {
  category: ParsedBadgeCategory;
  pointsValue: number;
  pointsLabel: string;
} {
  if (/\bgear\b|first ai agent/i.test(title)) {
    return { category: 'gear', pointsValue: 0, pointsLabel: 'GEAR' };
  }
  if (/\btrivia\b/i.test(title)) {
    return { category: 'trivia', pointsValue: 1, pointsLabel: '1 pt' };
  }
  if (
    /\b(arcade\s+(adventure|voyage|base\s*camp|trail|certification|hero|diurnal|sprint|cup|arena|finish)|level\s*[1-3]\b|work meets play|future ready|prompt arcade|cloud hero|logic log|skill up summer|the arcade|google cloud arcade)\b/i.test(
      title
    )
  ) {
    return { category: 'game', pointsValue: 1, pointsLabel: '1 pt' };
  }
  if (/\blab[-\s]?free\b|special\s*event/i.test(title)) {
    return { category: 'special', pointsValue: 1, pointsLabel: '1 pt' };
  }
  return { category: 'skill', pointsValue: 0.5, pointsLabel: '0.5 pt' };
}

export function parseProfileText(rawInput: string, targetYear = 2026): ParsedProfileResult {
  const text = rawInput.trim();
  if (!text) {
    return {
      games: 0,
      trivia: 0,
      skillBadges: 0,
      specialBonus: 0,
      duplicatesRemoved: 0,
      excludedCount: 0,
      detectedGear: false,
      detectedTitles: [],
      badges: [],
      rawMatchesCount: 0,
    };
  }

  let entries: { title: string; earnedDate: string | null }[] = [];

  if (/<[a-z][\s\S]*>/i.test(text)) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      const cards = doc.querySelectorAll('.profile-badge');
      if (cards.length > 0) {
        cards.forEach((card) => {
          const titleNode = card.querySelector('.ql-title-medium, h3, h4, span');
          const clean = titleNode?.textContent?.replace(/\s+/g, ' ').trim() || '';
          const dateMatch = card.textContent?.match(/Earned\s+([A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4})/i);
          if (clean.length >= 5 && clean.length <= 140) {
            entries.push({ title: clean, earnedDate: dateMatch?.[1] ?? null });
          }
        });
      } else {
        doc.querySelectorAll('.ql-title-medium, h3, h4').forEach((node) => {
          const clean = node.textContent?.replace(/\s+/g, ' ').trim() || '';
          if (clean.length >= 6 && clean.length <= 120) {
            entries.push({ title: clean, earnedDate: null });
          }
        });
      }
    } catch {
      // Fallback below
    }
  }

  if (entries.length === 0) {
    const rawLines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim());
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];
      if (!line || line.length < 5 || line.length > 140) continue;
      if (/^earned\s+/i.test(line)) continue;
      if (
        /^(learn more|share|view badge|profile|badges|labs|public profile|sign in|skip to|member since|refresh page|privacy|terms|about|report abuse|cookie|league|google skills|arcade points)/i.test(
          line
        )
      ) {
        continue;
      }

      // Check inline date: "Prompt Design in Vertex AI || Earned Mar 12, 2026"
      const [cleanTitlePart, inlineDate] = line.split('||').map((s) => s.trim());
      let earnedDate: string | null = inlineDate || null;

      // Also check next line for "Earned Mon DD, YYYY"
      if (!earnedDate && i + 1 < rawLines.length) {
        const nextDate = rawLines[i + 1].match(/Earned\s+([A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4})/i);
        if (nextDate?.[1]) earnedDate = nextDate[1];
      }

      if (cleanTitlePart.length >= 5) {
        entries.push({ title: cleanTitlePart, earnedDate });
      }
    }
  }

  const seen = new Set<string>();
  let duplicatesRemoved = 0;
  let excludedCount = 0;
  let games = 0;
  let trivia = 0;
  let skillBadges = 0;
  let specialBonus = 0;
  let detectedGear = false;
  const detectedTitles: string[] = [];
  const badges: ParsedBadgeItem[] = [];

  for (const entry of entries) {
    const key = entry.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!key || key.length < 5) continue;

    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    seen.add(key);

    const { category, pointsValue, pointsLabel } = classifyBadgeTitle(entry.title);

    // Filter out badges earned before the target Arcade season year (when date is known)
    let excluded = false;
    let excludeReason: string | undefined;
    if (entry.earnedDate) {
      const yearMatch = entry.earnedDate.match(/(\d{4})/);
      const year = yearMatch ? Number(yearMatch[1]) : null;
      if (year && year < targetYear && category !== 'gear') {
        excluded = true;
        excludeReason = `Earned ${year}`;
        excludedCount++;
      }
    }

    badges.push({
      title: entry.title,
      category,
      pointsValue: excluded ? 0 : pointsValue,
      pointsLabel: excluded ? '0 pt' : pointsLabel,
      earnedDate: entry.earnedDate,
      excluded,
      excludeReason,
    });

    if (excluded) continue;

    if (category === 'gear') {
      detectedGear = true;
      detectedTitles.push(`[GEAR] ${entry.title}`);
    } else if (category === 'trivia') {
      trivia++;
      detectedTitles.push(`[TRIVIA] ${entry.title}`);
    } else if (category === 'game') {
      games++;
      detectedTitles.push(`[GAME] ${entry.title}`);
    } else if (category === 'special') {
      specialBonus++;
      detectedTitles.push(`[SPECIAL] ${entry.title}`);
    } else {
      skillBadges++;
      detectedTitles.push(`[SKILL] ${entry.title}`);
    }
  }

  return {
    games,
    trivia,
    skillBadges,
    specialBonus,
    duplicatesRemoved,
    excludedCount,
    detectedGear,
    detectedTitles: detectedTitles.slice(0, 80),
    badges,
    rawMatchesCount: entries.length,
  };
}

export function formatSummaryText(state: CalculatorState, score: ScoreBreakdown): string {
  const lines = [
    `Google Skills Arcade Score Summary`,
    `----------------------`,
    `Total Points: ${formatPts(score.totalPoints)} pts`,
    `Current Tier: ${score.currentTier.id === 'explorer' ? 'None' : score.currentTier.name}`,
    score.nextTier
      ? `Next Tier: ${score.nextTier.name} (${formatPts(score.pointsToNextTier)} pts to unlock)`
      : `Max tier unlocked`,
    ``,
    `Breakdown:`,
    `- Arcade Games: ${state.games} (${formatPts(score.gamePoints)} pts)`,
    `- Trivia Badges: ${state.trivia} (${formatPts(score.triviaPoints)} pts)`,
    `- Skill Badges: ${state.skillBadges} (${formatPts(score.skillPoints)} pts)`,
  ];

  if (score.specialPoints > 0) {
    lines.push(`- Special / Bonus: ${formatPts(score.specialPoints)} pts`);
  }
  if (state.facilitatorMode) {
    lines.push(
      `- Facilitator Bonus: +${score.milestoneBonusPoints} pts (${score.highestMilestone ? score.highestMilestone.name : 'In Progress'})`
    );
  }
  if (score.gearBonusPoints > 0) {
    lines.push(`- Bonus Quest (GEAR): +${score.gearBonusPoints} pts`);
  }

  lines.push(``, `Calculated with Arcade Points Calculator`);
  return lines.join('\n');
}
