export type UpdateCategory =
  | 'Swag Drop'
  | 'Tiers & Rules'
  | 'Build-a-thon & AI'
  | 'Facilitator'
  | 'Announcement';

export interface OfficialAnnouncement {
  id: number;
  title: string;
  excerpt: string;
  url: string;
  createdAt: string;
  category: UpdateCategory;
  tierTags: string[];
  imageUrl: string | null;
  author: string;
  pinned: boolean;
  views: number;
}

export interface SiteCheck {
  id: string;
  label: string;
  url: string;
  ok: boolean;
  status: number;
}

export interface OfficialUpdatesPayload {
  lastSyncedAt: string;
  latestPostDate: string | null;
  sourceLabel: string;
  sourceUrl: string;
  syncIntervalHours: number;
  announcements: OfficialAnnouncement[];
  swagDrops: OfficialAnnouncement[];
  siteChecks: SiteCheck[];
}

export async function loadOfficialUpdates(): Promise<OfficialUpdatesPayload | null> {
  const url = `${import.meta.env.BASE_URL}data/official-updates.json?t=${Date.now()}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return null;
  return (await res.json()) as OfficialUpdatesPayload;
}

export function formatRelativeDate(iso: string | null | undefined): string {
  if (!iso) return 'Recently';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
