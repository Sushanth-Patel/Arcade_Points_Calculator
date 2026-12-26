export type SeasonId = '2026' | '2025';

export type TierId = 'explorer' | 'novice' | 'trooper' | 'ranger' | 'champion' | 'legend';

export interface SwagTier {
  id: TierId;
  name: string;
  minPoints: number;
  maxPoints: number | null;
  tagline: string;
  color: string;
  softColor: string;
  stickerText: string;
  cap?: number;
  swagImage?: string;
  swagItems: string[];
  badgeIcon: 'compass' | 'sparkles' | 'shield' | 'rocket' | 'crown' | 'trophy';
}

export interface SeasonConfig {
  id: SeasonId;
  label: string;
  shortLabel: string;
  note: string;
  tiers: SwagTier[];
  waterfallNote: string;
}

export interface FacilitatorMilestone {
  id: string;
  level: number;
  name: string;
  shortName: string;
  requiredGames: number;
  requiredSkillBadges: number;
  bonusPoints: number;
  color: string;
  softColor: string;
  description: string;
}

export type BadgeCategory = 'game' | 'trivia' | 'skill' | 'special';

export interface CatalogBadge {
  id: string;
  title: string;
  category: BadgeCategory;
  track: string;
  difficulty: 'Intro' | 'Core' | 'Challenge' | 'AI';
  pointsLabel: string;
  labsCount: number;
  keywords: string[];
  estMinutes: number;
}

export interface SampleProfile {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  games: number;
  trivia: number;
  skillBadges: number;
  specialBonus: number;
  facilitatorMode: boolean;
  gearBonus: boolean;
  accent: string;
}

// Official Google-only reference links
export const OFFICIAL_LINKS = [
  { label: 'Google Skills', href: 'https://www.skills.google/' },
  { label: 'Official Arcade', href: 'https://go.cloudskillsboost.google/arcade' },
  { label: 'Facilitator Portal', href: 'https://rsvp.withgoogle.com/events/arcade-facilitator/home' },
  { label: 'Google Dev Forums', href: 'https://discuss.google.dev/' },
];

const JSDELIVR_SWAGS =
  'https://cdn.jsdelivr.net/gh/prateekrajput08/ArcadePointsCalci-jsDelivr@main/images/swags';

const swagUrl = (file: string) => `${JSDELIVR_SWAGS}/${encodeURIComponent(file)}`;

export const OFFICIAL_SWAG_ITEMS = [
  { name: 'Arcade Trooper Pack', tier: 'Trooper', image: swagUrl('arcade-trooper.png') },
  { name: 'The Arcade Magic Mug', tier: 'Trooper · Ranger', image: swagUrl('The Arcade Magic Mug.png') },
  { name: 'The Arcade Travel Bottle', tier: 'Trooper · Ranger', image: swagUrl('The Arcade Travel Bottle.png') },
  { name: 'The Arcade Polo T-Shirt', tier: 'Trooper · Ranger', image: swagUrl('The Arcade Polo T-Shirt.png') },
  { name: 'The Arcade Vacuum Tumbler', tier: 'Ranger', image: swagUrl('The Arcade Vacuum Tumbler.png') },
  { name: 'The Arcade Backpack', tier: 'Ranger · Champion', image: swagUrl('The Arcade Backpack.png') },
  { name: 'The Arcade Weather-Shield Jacket', tier: 'Champion', image: swagUrl('The Arcade Weather-Shield Jacket.png') },
  { name: 'The Arcade TechPack', tier: 'Champion', image: swagUrl('The Arcade TechPack.png') },
  { name: 'The Arcade PopUp Pro', tier: 'Champion', image: swagUrl('The Arcade PopUp Pro.png') },
  { name: 'The Arcade Smart GaN Charger', tier: 'Legend', image: swagUrl('The Arcade Smart GaN Charger.png') },
  { name: 'LumiSnap Magnetic Fill Light', tier: 'Legend', image: swagUrl('The Arcade LumiSnap Magnetic Fill Light.png') },
  { name: 'Arcade Sticker Packs', tier: 'All Tiers', image: swagUrl('Arcade Sticker Packs.png') },
  { name: 'Arcade Pen Set', tier: 'All Tiers', image: swagUrl('Arcade Pen Set.png') },
];

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  '2026': {
    id: '2026',
    label: '2026 Season',
    shortLabel: '2026',
    note: 'Source: official Google Developer Forums (discuss.google.dev) — Novice tier retired, single end-of-year Prize Counter opening with strict per-tier caps and a first-come, first-served Waterfall System.',
    waterfallNote: 'If a higher tier cap fills up before you claim at the Prize Counter, your eligibility automatically waterfalls down to the front of the next tier pool below.',
    tiers: [
      {
        id: 'trooper',
        name: 'Arcade Trooper',
        minPoints: 50,
        maxPoints: 74,
        tagline: 'Entry 2026 milestone tier on Google Skills Arcade.',
        color: '#7AC4FF',
        softColor: '#CFEAFF',
        stickerText: '50–74 PTS',
        cap: 6000,
        swagImage: swagUrl('arcade-trooper.png'),
        swagItems: ['Arcade Trooper Backpack', 'Travel Bottle', 'The Arcade Magic Mug', 'Arcade Polo T-Shirt'],
        badgeIcon: 'shield',
      },
      {
        id: 'ranger',
        name: 'Arcade Ranger',
        minPoints: 75,
        maxPoints: 94,
        tagline: 'Mid-tier milestone for consistent lab & trivia builders.',
        color: '#6EE7B7',
        softColor: '#C9FBE4',
        stickerText: '75–94 PTS',
        cap: 4000,
        swagImage: swagUrl('arcade-ranger.png'),
        swagItems: ['The Arcade Backpack', 'Vacuum Tumbler', 'Magic Mug & Polo T-Shirt'],
        badgeIcon: 'rocket',
      },
      {
        id: 'champion',
        name: 'Arcade Champion',
        minPoints: 95,
        maxPoints: 119,
        tagline: 'Advanced tier unlocking windproof Google Cloud apparel.',
        color: '#C4B5FD',
        softColor: '#E8E1FF',
        stickerText: '95–119 PTS',
        cap: 3000,
        swagImage: swagUrl('arcade-champion.png'),
        swagItems: ['Weather-Shield Jacket', 'The Arcade TechPack', 'The Arcade PopUp Pro'],
        badgeIcon: 'crown',
      },
      {
        id: 'legend',
        name: 'Arcade Legend',
        minPoints: 120,
        maxPoints: null,
        tagline: 'Summit tier — limited to the first 2,500 eligible claimers.',
        color: '#FFE066',
        softColor: '#FFF1B3',
        stickerText: '120+ PTS',
        cap: 2500,
        swagImage: swagUrl('arcade-legend.png'),
        swagItems: ['Legend Backpack', 'Smart GaN Charger', 'LumiSnap Magnetic Fill Light'],
        badgeIcon: 'trophy',
      },
    ],
  },
  '2025': {
    id: '2025',
    label: '2025 Season',
    shortLabel: '2025',
    note: 'Historical 5-tier structure from the 2025 Google Cloud Arcade cycle, kept for reference & threshold comparison.',
    waterfallNote: 'In 2025, thresholds started at Novice (25 pts) and topped out at Legend (95+ pts).',
    tiers: [
      {
        id: 'novice',
        name: 'Arcade Novice',
        minPoints: 25,
        maxPoints: 44,
        tagline: 'Legacy 2025 starter tier (retired in 2026).',
        color: '#FDBA74',
        softColor: '#FFE5C7',
        stickerText: '25–44 PTS',
        swagItems: ['Starter Accessories', 'Google Cloud Stickers'],
        badgeIcon: 'sparkles',
      },
      {
        id: 'trooper',
        name: 'Arcade Trooper',
        minPoints: 45,
        maxPoints: 64,
        tagline: 'Solid progression across games & skill badges.',
        color: '#7AC4FF',
        softColor: '#CFEAFF',
        stickerText: '45–64 PTS',
        swagImage: swagUrl('arcade-season-1-2025-swags.jpg'),
        swagItems: ['The Arcade Magic Mug', 'Travel Bottle', 'Trooper Gear'],
        badgeIcon: 'shield',
      },
      {
        id: 'ranger',
        name: 'Arcade Ranger',
        minPoints: 65,
        maxPoints: 74,
        tagline: 'Mid-tier swag bundle unlocked.',
        color: '#6EE7B7',
        softColor: '#C9FBE4',
        stickerText: '65–74 PTS',
        swagImage: swagUrl('arcade-season-2-2025-swags.jpg'),
        swagItems: ['Arcade Backpack', 'Vacuum Tumbler', 'DIY Tech Kit'],
        badgeIcon: 'rocket',
      },
      {
        id: 'champion',
        name: 'Arcade Champion',
        minPoints: 75,
        maxPoints: 94,
        tagline: 'High-achiever tier with Weather-Shield outerwear.',
        color: '#C4B5FD',
        softColor: '#E8E1FF',
        stickerText: '75–94 PTS',
        swagImage: swagUrl('arcade-champion.png'),
        swagItems: ['Weather-Shield Jacket', 'TechPack Organizer'],
        badgeIcon: 'crown',
      },
      {
        id: 'legend',
        name: 'Arcade Legend',
        minPoints: 95,
        maxPoints: null,
        tagline: 'Maximum 2025 prize counter tier.',
        color: '#FFE066',
        softColor: '#FFF1B3',
        stickerText: '95+ PTS',
        swagImage: swagUrl('arcade-legend.png'),
        swagItems: ['Legend Backpack', 'Smart Tech Gear'],
        badgeIcon: 'trophy',
      },
    ],
  },
};

export const EXPLORER_TIER: SwagTier = {
  id: 'explorer',
  name: 'Cloud Explorer',
  minPoints: 0,
  maxPoints: 49,
  tagline: 'Warming up! Complete Games, Trivia, and Skill Badges on Google Skills to hit Trooper.',
  color: '#FF8DA1',
  softColor: '#FFD6DE',
  stickerText: 'START',
  swagItems: ['Digital Badges', 'Hands-On Labs', 'Cohort Progress'],
  badgeIcon: 'compass',
};

// Official Google Cloud Arcade Facilitator Program milestones (non-stacking highest tier)
export const FACILITATOR_MILESTONES: FacilitatorMilestone[] = [
  {
    id: 'm1',
    level: 1,
    name: 'Milestone 1',
    shortName: 'M1',
    requiredGames: 6,
    requiredSkillBadges: 18,
    bonusPoints: 5,
    color: '#7AC4FF',
    softColor: '#CFEAFF',
    description: '15 Arcade + 5 Bonus (20 pts). Unlocks eligibility for the +10 GEAR AI Agent Bonus Milestone.',
  },
  {
    id: 'm2',
    level: 2,
    name: 'Milestone 2',
    shortName: 'M2',
    requiredGames: 8,
    requiredSkillBadges: 34,
    bonusPoints: 15,
    color: '#6EE7B7',
    softColor: '#C9FBE4',
    description: '25 Arcade + 15 Bonus (40 pts). Replaces M1 bonus (non-stacking).',
  },
  {
    id: 'm3',
    level: 3,
    name: 'Milestone 3',
    shortName: 'M3',
    requiredGames: 10,
    requiredSkillBadges: 50,
    bonusPoints: 25,
    color: '#C4B5FD',
    softColor: '#E8E1FF',
    description: 'Advanced Facilitator milestone awarding +25 bonus points.',
  },
  {
    id: 'm4',
    level: 4,
    name: 'Ultimate Milestone',
    shortName: 'ULT',
    requiredGames: 12,
    requiredSkillBadges: 66,
    bonusPoints: 35,
    color: '#FFE066',
    softColor: '#FFF1B3',
    description: 'Final Facilitator milestone awarding +35 bonus points.',
  },
];

export const GEAR_BONUS_POINTS = 10;

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: 'starter',
    label: 'Trooper',
    subtitle: '52 pts · M1',
    url: 'https://www.skills.google/public_profiles/demo-trooper-2026',
    games: 18,
    trivia: 10,
    skillBadges: 19,
    specialBonus: 0,
    facilitatorMode: true,
    gearBonus: true,
    accent: '#7AC4FF',
  },
  {
    id: 'mid',
    label: 'Ranger',
    subtitle: '78 pts · M2',
    url: 'https://www.skills.google/public_profiles/demo-ranger-m2',
    games: 20,
    trivia: 10,
    skillBadges: 36,
    specialBonus: 5,
    facilitatorMode: true,
    gearBonus: true,
    accent: '#6EE7B7',
  },
  {
    id: 'champion',
    label: 'Champion',
    subtitle: '98 pts · M3',
    url: 'https://www.skills.google/public_profiles/demo-champion-98',
    games: 24,
    trivia: 10,
    skillBadges: 50,
    specialBonus: 4,
    facilitatorMode: true,
    gearBonus: true,
    accent: '#C4B5FD',
  },
  {
    id: 'legend',
    label: 'Legend',
    subtitle: '126 pts · ULT',
    url: 'https://www.skills.google/public_profiles/demo-legend-126',
    games: 28,
    trivia: 12,
    skillBadges: 66,
    specialBonus: 8,
    facilitatorMode: true,
    gearBonus: true,
    accent: '#FFE066',
  },
];

export const BADGE_CATALOG: CatalogBadge[] = [
  // Official Game tracks on Google Skills
  { id: 'g1', title: 'Level 1: Application Design & Delivery', category: 'game', track: 'Level 1 Game', difficulty: 'Intro', pointsLabel: '1 pt', labsCount: 8, keywords: ['level 1', 'application design'], estMinutes: 140 },
  { id: 'g2', title: 'Level 2: Cloud Infrastructure & Ops', category: 'game', track: 'Level 2 Game', difficulty: 'Core', pointsLabel: '1 pt', labsCount: 10, keywords: ['level 2', 'infrastructure'], estMinutes: 180 },
  { id: 'g3', title: 'Level 3: GenAI & Vertex Studio', category: 'game', track: 'Level 3 Game', difficulty: 'AI', pointsLabel: '1 pt', labsCount: 9, keywords: ['level 3', 'genai', 'vertex'], estMinutes: 165 },
  { id: 'g4', title: 'Arcade Base Camp: Cloud Foundations', category: 'game', track: 'Base Camp', difficulty: 'Intro', pointsLabel: '1 pt', labsCount: 6, keywords: ['base camp', 'foundations'], estMinutes: 95 },
  { id: 'g5', title: 'Arcade Certification Zone', category: 'game', track: 'Special Game', difficulty: 'Core', pointsLabel: '1 pt', labsCount: 8, keywords: ['certification zone'], estMinutes: 130 },
  { id: 'g6', title: 'Arcade Trail: Kubernetes Deployments', category: 'game', track: 'Trail Game', difficulty: 'Challenge', pointsLabel: '1 pt', labsCount: 10, keywords: ['arcade trail', 'kubernetes'], estMinutes: 195 },
  { id: 'g7', title: 'Future Ready: Data & BigQuery Sprint', category: 'game', track: 'Monthly Game', difficulty: 'Core', pointsLabel: '1 pt', labsCount: 7, keywords: ['future ready', 'bigquery sprint'], estMinutes: 120 },
  { id: 'g8', title: 'Work Meets Play: Serverless Run', category: 'game', track: 'Monthly Game', difficulty: 'Intro', pointsLabel: '1 pt', labsCount: 6, keywords: ['work meets play', 'serverless'], estMinutes: 90 },

  // Trivia
  { id: 't1', title: 'The Arcade Trivia: Week 1', category: 'trivia', track: 'Weekly Trivia', difficulty: 'Intro', pointsLabel: '1 pt', labsCount: 2, keywords: ['trivia', 'week 1'], estMinutes: 25 },
  { id: 't2', title: 'The Arcade Trivia: Week 2', category: 'trivia', track: 'Weekly Trivia', difficulty: 'AI', pointsLabel: '1 pt', labsCount: 2, keywords: ['trivia', 'week 2'], estMinutes: 30 },
  { id: 't3', title: 'The Arcade Trivia: Week 3', category: 'trivia', track: 'Weekly Trivia', difficulty: 'Core', pointsLabel: '1 pt', labsCount: 2, keywords: ['trivia', 'week 3'], estMinutes: 30 },
  { id: 't4', title: 'The Arcade Trivia: Week 4', category: 'trivia', track: 'Weekly Trivia', difficulty: 'Core', pointsLabel: '1 pt', labsCount: 2, keywords: ['trivia', 'week 4'], estMinutes: 30 },

  // Official Google Skills Skill Badges (2 badges = 1 pt)
  { id: 's1', title: 'Build Real World AI Applications with Gemini', category: 'skill', track: 'Skill Badge', difficulty: 'AI', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['gemini', 'real world ai'], estMinutes: 75 },
  { id: 's2', title: 'Prompt Design in Vertex AI', category: 'skill', track: 'Skill Badge', difficulty: 'AI', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['prompt design', 'vertex ai'], estMinutes: 70 },
  { id: 's3', title: 'Develop GenAI Apps with Gemini & Streamlit', category: 'skill', track: 'Skill Badge', difficulty: 'AI', pointsLabel: '0.5 pt (2=1)', labsCount: 5, keywords: ['streamlit', 'genai apps'], estMinutes: 100 },
  { id: 's4', title: 'Implement Load Balancing on Compute Engine', category: 'skill', track: 'Skill Badge', difficulty: 'Core', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['load balancing', 'compute engine'], estMinutes: 90 },
  { id: 's5', title: 'Set Up an App Dev Environment on Google Cloud', category: 'skill', track: 'Skill Badge', difficulty: 'Intro', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['app dev environment'], estMinutes: 80 },
  { id: 's6', title: 'Prepare Data for ML APIs on Google Cloud', category: 'skill', track: 'Skill Badge', difficulty: 'Core', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['prepare data', 'ml apis'], estMinutes: 85 },
  { id: 's7', title: 'Manage Kubernetes in Google Cloud', category: 'skill', track: 'Skill Badge', difficulty: 'Challenge', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['manage kubernetes', 'gke'], estMinutes: 110 },
  { id: 's8', title: 'Derive Insights from BigQuery Data', category: 'skill', track: 'Skill Badge', difficulty: 'Core', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['derive insights', 'bigquery'], estMinutes: 90 },
  { id: 's9', title: 'Configure Service Accounts & IAM Roles', category: 'skill', track: 'Skill Badge', difficulty: 'Core', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['service accounts', 'iam'], estMinutes: 85 },
  { id: 's10', title: 'Automate Infrastructure with Terraform', category: 'skill', track: 'Skill Badge', difficulty: 'Challenge', pointsLabel: '0.5 pt (2=1)', labsCount: 4, keywords: ['terraform', 'infrastructure'], estMinutes: 120 },

  // Official Facilitator GEAR Bonus
  { id: 'sp1', title: 'Arcade - GEAR Google Developer Badge', category: 'special', track: 'GEAR Prereq', difficulty: 'AI', pointsLabel: 'Required', labsCount: 1, keywords: ['gear'], estMinutes: 30 },
  { id: 'sp2', title: 'Build Your First AI Agent (Vertex AI)', category: 'special', track: 'GEAR Bonus', difficulty: 'AI', pointsLabel: '+10 w/ M1', labsCount: 2, keywords: ['ai agent', 'vertex'], estMinutes: 60 },
];

export const FAQ_ITEMS = [
  {
    q: 'How are Google Skills Arcade points calculated?',
    a: 'Per Google’s official Arcade rules on Google Skills (formerly Google Cloud Skills Boost), each completed Game Badge and Trivia Badge awards 1 point. Every 2 completed Skill Badges award 1 point (rounded down). Duplicate badges never stack twice.',
  },
  {
    q: 'What are the official 2026 Arcade tier caps & thresholds?',
    a: 'From the official announcement on discuss.google.dev: Novice is retired for 2026. The four tiers are Trooper (50–74 pts, capped at 6,000 players), Ranger (75–94 pts, capped at 4,000 players), Champion (95–119 pts, capped at 3,000 players), and Legend (120+ pts, capped at 2,500 players).',
  },
  {
    q: 'How does the Waterfall System at the Prize Counter work?',
    a: 'In 2026, Google runs a single unified end-of-year Prize Counter opening on a first-come, first-served basis. If a higher tier’s cap fills before you redeem, your eligibility safely waterfalls down to the front of the next tier pool below so your earned points are protected.',
  },
  {
    q: 'How do Facilitator Program bonus points and GEAR work?',
    a: 'Enrolled Facilitator participants must earn both the GEAR program badge and the Arcade - GEAR badge on their Google Developer profile. Milestone bonuses do not stack — you receive only the highest milestone achieved (M1: +5, M2: +15, M3: +25, Ultimate: +35). Completing Milestone 1 and submitting your Vertex AI Agent verification earns an extra +10 bonus points.',
  },
  {
    q: 'How does automatic URL extraction work?',
    a: 'Paste your public Google Skills profile URL (skills.google/public_profiles/... or cloudskillsboost.google/public_profiles/...) and click Calculate Points. Your profile view, earned badges, and deduplicated totals load automatically — no login or password needed.',
  },
  {
    q: 'What are the official eligibility rules for claiming swag?',
    a: 'Your Google Skills profile must be set to Public, the email registered for Arcade emails, the Prize Counter form, and your Google Skills profile must match, and fair play applies (no buying/selling codes or unauthorized automation).',
  },
];
