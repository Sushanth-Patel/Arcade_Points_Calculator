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

export function calculateScore(state: CalculatorState): ScoreBreakdown {
  const games = Math.max(0, Math.floor(state.games));
  const trivia = Math.max(0, Math.floor(state.trivia));
  const skillBadges = Math.max(0, Math.floor(state.skillBadges));
  const specialPoints = Math.max(0, Math.floor(state.specialBonus));

  const gamePoints = games;
  const triviaPoints = trivia;
  const skillPoints = Math.floor(skillBadges / 2);
  const unpairedSkillBadge = skillBadges % 2 === 1;
  const baseArcadePoints = gamePoints + triviaPoints + skillPoints + specialPoints;

  // Determine highest achieved facilitator milestone (non-stacking!)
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
  const gearBonusPoints = gearEligible && state.gearBonus ? GEAR_BONUS_POINTS : 0;

  const totalPoints = baseArcadePoints + milestoneBonusPoints + gearBonusPoints;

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

  const pointsToNextTier = nextTier ? Math.max(0, nextTier.minPoints - totalPoints) : 0;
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
  const gap = targetTier.minPoints - current.totalPoints;

  if (gap <= 0) {
    return [];
  }

  const paths: GoalPath[] = [];

  // Path 1: Fast Game & Trivia Sprint
  const fastTrivia = Math.min(gap, 6);
  const fastGames = Math.max(0, gap - fastTrivia);
  paths.push({
    id: 'fast-sprint',
    title: 'Fast Sprint (Games + Trivia)',
    subtitle: 'Quickest points per hour since every Game & Trivia badge counts as a full 1 pt.',
    badgeLabel: 'FASTEST',
    color: '#FF8DA1',
    addGames: fastGames,
    addTrivia: fastTrivia,
    addSkillBadges: 0,
    enableFacilitator: state.facilitatorMode,
    enableGear: state.gearBonus,
    resultingPoints: current.totalPoints + fastGames + fastTrivia,
  });

  // Path 2: Balanced Mix
  const pairOffset = current.unpairedSkillBadge ? 1 : 0;
  const targetSkillPts = Math.ceil(gap * 0.4);
  const balSkills = targetSkillPts * 2 - pairOffset;
  const remainingAfterSkill = Math.max(0, gap - targetSkillPts);
  const balTrivia = Math.min(remainingAfterSkill, Math.ceil(remainingAfterSkill * 0.35));
  const balGames = Math.max(0, remainingAfterSkill - balTrivia);
  const simBalanced = calculateScore({
    ...state,
    games: state.games + balGames,
    trivia: state.trivia + balTrivia,
    skillBadges: state.skillBadges + Math.max(0, balSkills),
  });
  paths.push({
    id: 'balanced',
    title: 'Balanced Builder Mix',
    subtitle: 'Spreads effort evenly across Arcade Games, quick Trivia quizzes, and Skill Badges.',
    badgeLabel: 'BALANCED',
    color: '#7AC4FF',
    addGames: balGames,
    addTrivia: balTrivia,
    addSkillBadges: Math.max(0, balSkills),
    enableFacilitator: state.facilitatorMode,
    enableGear: state.gearBonus,
    resultingPoints: simBalanced.totalPoints,
  });

  // Path 3: Facilitator Bonus Jump (if there is an unreached milestone)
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
    const stillShort = Math.max(0, targetTier.minPoints - simMilestone.totalPoints);
    const extraGames = stillShort;
    const finalSim = calculateScore({
      ...simState,
      games: simState.games + extraGames,
    });
    paths.push({
      id: 'facilitator-jump',
      title: `Unlock ${milestoneCandidate.name} Bonus`,
      subtitle: `Triggers +${milestoneCandidate.bonusPoints} bonus pts${!state.gearBonus ? ' + GEAR +10' : ''} to skyrocket past ${targetTier.name}!`,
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
  pointsLabel: string;
}

export interface ParsedProfileResult {
  games: number;
  trivia: number;
  skillBadges: number;
  specialBonus: number;
  duplicatesRemoved: number;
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

export function parseProfileText(rawInput: string): ParsedProfileResult {
  const text = rawInput.trim();
  if (!text) {
    return {
      games: 0,
      trivia: 0,
      skillBadges: 0,
      specialBonus: 0,
      duplicatesRemoved: 0,
      detectedGear: false,
      detectedTitles: [],
      badges: [],
      rawMatchesCount: 0,
    };
  }

  let candidateLines: string[] = [];

  // If HTML was pasted, parse DOM cleanly to extract badge titles
  if (/<[a-z][\s\S]*>/i.test(text)) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'text/html');
      const selectors = [
        '.profile-badge .ql-title-medium',
        '.profile-badge span',
        '.ql-title-medium',
        'h3',
        'h4',
        'img[alt]',
      ];
      for (const sel of selectors) {
        const nodes = doc.querySelectorAll(sel);
        nodes.forEach((node) => {
          const val = node.tagName === 'IMG'
            ? (node.getAttribute('alt') || '')
            : (node.textContent || '');
          const clean = val.replace(/\s+/g, ' ').trim();
          if (clean.length >= 6 && clean.length <= 120) {
            candidateLines.push(clean);
          }
        });
        if (candidateLines.length >= 3) break;
      }
    } catch {
      // Fall back to line split below
    }
  }

  if (candidateLines.length === 0) {
    candidateLines = text
      .split(/\r?\n/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter((l) => {
        if (l.length < 6 || l.length > 120) return false;
        if (/^earned\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(l)) return false;
        if (/^(learn more|share|view badge|profile|badges|labs|public profile|sign in)/i.test(l)) return false;
        return true;
      });
  }

  const seen = new Set<string>();
  let duplicatesRemoved = 0;
  let games = 0;
  let trivia = 0;
  let skillBadges = 0;
  let specialBonus = 0;
  let detectedGear = false;
  const detectedTitles: string[] = [];
  const badges: ParsedBadgeItem[] = [];

  for (const line of candidateLines) {
    const key = line.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!key || key.length < 5) continue;

    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    seen.add(key);

    if (/\bgear\b|first ai agent/i.test(line)) {
      detectedGear = true;
      detectedTitles.push(`[GEAR] ${line}`);
      badges.push({ title: line, category: 'gear', pointsLabel: '+10 w/ M1' });
      continue;
    }

    if (/\btrivia\b/i.test(line)) {
      trivia++;
      detectedTitles.push(`[TRIVIA] ${line}`);
      badges.push({ title: line, category: 'trivia', pointsLabel: '1 pt' });
    } else if (
      /\blevel\s*[1-3]\b|arcade\s*(base\s*camp|trail|certification|hero|diurnal|adventure)|work meets play|future ready|prompt arcade|cloud hero/i.test(
        line
      )
    ) {
      games++;
      detectedTitles.push(`[GAME] ${line}`);
      badges.push({ title: line, category: 'game', pointsLabel: '1 pt' });
    } else if (/\blab[-\s]?free\b|special\s*event/i.test(line)) {
      specialBonus++;
      detectedTitles.push(`[SPECIAL] ${line}`);
      badges.push({ title: line, category: 'special', pointsLabel: '1 pt' });
    } else {
      skillBadges++;
      detectedTitles.push(`[SKILL] ${line}`);
      badges.push({ title: line, category: 'skill', pointsLabel: '0.5 pt' });
    }
  }

  return {
    games,
    trivia,
    skillBadges,
    specialBonus,
    duplicatesRemoved,
    detectedGear,
    detectedTitles: detectedTitles.slice(0, 60),
    badges,
    rawMatchesCount: candidateLines.length,
  };
}

export function formatSummaryText(state: CalculatorState, score: ScoreBreakdown): string {
  const lines = [
    `Google Skills Arcade Score Summary`,
    `----------------------`,
    `Total Points: ${score.totalPoints} pts`,
    `Current Tier: ${score.currentTier.name}`,
    score.nextTier
      ? `Next Tier: ${score.nextTier.name} (${score.pointsToNextTier} pts to go)`
      : `Max tier unlocked`,
    ``,
    `Breakdown:`,
    `- Arcade Games: ${state.games} (${score.gamePoints} pts)`,
    `- Trivia Badges: ${state.trivia} (${score.triviaPoints} pts)`,
    `- Skill Badges: ${state.skillBadges} (${score.skillPoints} pts${score.unpairedSkillBadge ? ', +1 unpaired' : ''})`,
  ];

  if (score.specialPoints > 0) {
    lines.push(`- Special / Bonus: ${score.specialPoints} pts`);
  }
  if (state.facilitatorMode) {
    lines.push(
      `- Facilitator Bonus: +${score.milestoneBonusPoints} pts (${score.highestMilestone ? score.highestMilestone.name : 'In Progress'})`
    );
    if (score.gearBonusPoints > 0) {
      lines.push(`- GEAR AI Agent Extra: +${score.gearBonusPoints} pts`);
    }
  }

  lines.push(``, `Calculated with Arcade Points Calculator`);
  return lines.join('\n');
}
