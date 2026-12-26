import {
  classifyBadgeTitle,
  parseProfileText,
  type ParsedBadgeCategory,
  type ParsedBadgeItem,
  type ParsedProfileResult,
} from './calculator';

export interface LiveFetchResult extends ParsedProfileResult {
  profileName: string;
  memberSince: string | null;
  league: string | null;
  normalizedUrl: string;
  sourceLabel: string;
  avatarUrl: string | null;
}

export function normalizePublicProfileUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let withProtocol = trimmed;
  if (!/^https?:\/\//i.test(withProtocol)) {
    withProtocol = `https://${withProtocol}`;
  }

  try {
    const parsed = new URL(withProtocol);
    const hostOk =
      parsed.hostname.includes('skills.google') ||
      parsed.hostname.includes('cloudskillsboost.google') ||
      parsed.hostname.includes('qwiklabs.com');
    const match = parsed.pathname.match(/\/public_profiles\/([a-zA-Z0-9-]+)/);
    if (!hostOk || !match) return null;
    return `https://www.skills.google/public_profiles/${match[1]}`;
  } catch {
    return null;
  }
}

function classifyBadgeWithModal(
  title: string,
  modalText: string
): { category: ParsedBadgeCategory; pointsValue: number; pointsLabel: string; notArcade?: boolean } {
  const t = title.trim();
  const m = modalText.toLowerCase();

  if (/\bgear\b|first ai agent/i.test(t)) {
    return { category: 'gear', pointsValue: 0, pointsLabel: 'GEAR' };
  }

  if (/\btrivia\b/i.test(t)) {
    return { category: 'trivia', pointsValue: 1, pointsLabel: '1 pt' };
  }

  // Official Google Skills Arcade game titles (including seasonal monthly games)
  if (
    /\b(arcade\s+(adventure|voyage|base\s*camp|trail|certification|hero|diurnal|sprint|cup|arena|finish)|level\s*[1-3]\b|work meets play|future ready|prompt arcade|cloud hero|logic log|skill up summer|the arcade)\b/i.test(
      t
    )
  ) {
    return { category: 'game', pointsValue: 1, pointsLabel: '1 pt' };
  }

  // If Google's official modal description is present, trust it first!
  if (m.length > 20) {
    if (/\bskill badge\b/i.test(m)) {
      return { category: 'skill', pointsValue: 0.5, pointsLabel: '0.5 pt' };
    }
    if (/\b(in this adventure|arcade game|this trivia|challenge labs thrown into|season to build)\b/i.test(m)) {
      return { category: 'game', pointsValue: 1, pointsLabel: '1 pt' };
    }
    if (/\blab[-\s]?free\b|special\s*event/i.test(t)) {
      return { category: 'special', pointsValue: 1, pointsLabel: '1 pt' };
    }
    // Non-skill regular completion courses / exam study guides do NOT count for Arcade points
    return { category: 'special', pointsValue: 0, pointsLabel: '0 pt', notArcade: true };
  }

  return classifyBadgeTitle(t);
}

function parseGoogleSkillsHtml(html: string, targetYear = 2026): {
  profileName: string;
  memberSince: string | null;
  league: string | null;
  avatarUrl: string | null;
  parsed: ParsedProfileResult;
} | null {
  if (!/profile-badge|ql-avatar|ql-display-small/i.test(html)) {
    return null;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Name
  const nameEl =
    doc.querySelector('h1.ql-display-small') ||
    doc.querySelector('h1') ||
    doc.querySelector('.profile-header h2');
  const profileName = nameEl?.textContent?.replace(/\s+/g, ' ').trim() || 'Google Skills Learner';

  // Exact profile avatar (<ql-avatar src="..."> first!)
  let avatarUrl: string | null = null;
  const qlAvatar = doc.querySelector('ql-avatar.profile-avatar, ql-avatar');
  const qlSrc = qlAvatar?.getAttribute('src') || qlAvatar?.getAttribute('image') || '';
  if (qlSrc && qlSrc.startsWith('http')) {
    avatarUrl = qlSrc;
  }
  if (!avatarUrl) {
    const imgMatch = html.match(/<ql-avatar[^>]*src="(https?:\/\/[^"]+)"/i);
    if (imgMatch?.[1]) avatarUrl = imgMatch[1];
  }
  if (!avatarUrl) {
    const gImg = Array.from(doc.querySelectorAll('img')).find((img) =>
      /googleusercontent\.com/i.test(img.getAttribute('src') || '')
    );
    if (gImg?.getAttribute('src')) avatarUrl = gImg.getAttribute('src');
  }

  // Upgrade small avatar thumbnails to crisp 320px
  if (avatarUrl && /googleusercontent\.com/i.test(avatarUrl)) {
    avatarUrl = avatarUrl.replace(/=s\d+-c/i, '=s320-c');
  }

  // Member since & League
  const bodyText = doc.body.textContent || '';
  const memberSince = bodyText.match(/Member since\s+(\d{4})/i)?.[1] ?? null;
  const leagueRaw =
    doc.querySelector('.profile-league h2, h2.ql-headline-medium')?.textContent?.trim() ||
    bodyText.match(/\b(Bronze|Silver|Gold|Diamond|Platinum|Emerald)\s+League\b/i)?.[0] ||
    null;
  const league = leagueRaw && /league/i.test(leagueRaw) ? leagueRaw : null;

  // Map modal descriptions by ID for authoritative Google badge-type detection
  const modalMap = new Map<string, string>();
  doc.querySelectorAll('ql-dialog[id], [id^="public-profile-award-modal-"]').forEach((dialog) => {
    const id = dialog.getAttribute('id');
    if (id) {
      modalMap.set(id, dialog.textContent?.replace(/\s+/g, ' ').trim() || '');
    }
  });

  // Extract every real .profile-badge card
  const badgeNodes = Array.from(doc.querySelectorAll('.profile-badge'));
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

  for (const node of badgeNodes) {
    const titleEl = node.querySelector('.ql-title-medium, h3, h4');
    const title = titleEl?.textContent?.replace(/\s+/g, ' ').trim() || '';
    if (!title || title.length < 3) continue;

    const key = title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    seen.add(key);

    const dateMatch = node.textContent?.match(/Earned\s+([A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4})/i);
    const earnedDate = dateMatch?.[1]?.replace(/\s+/g, ' ').trim() ?? null;
    const verifyUrl = node.querySelector('a[href*="/badges/"]')?.getAttribute('href') ?? null;
    const imageUrl = node.querySelector('img')?.getAttribute('src') ?? null;

    const modalId = node.querySelector('ql-button[modal]')?.getAttribute('modal') ?? null;
    const modalText = modalId ? modalMap.get(modalId) || '' : '';

    const classified = classifyBadgeWithModal(title, modalText);

    let excluded = Boolean(classified.notArcade);
    let excludeReason = classified.notArcade ? 'Non-Arcade course' : undefined;

    if (!excluded && earnedDate && classified.category !== 'gear') {
      const year = Number(earnedDate.match(/(\d{4})/)?.[1] || 0);
      if (year && year < targetYear) {
        excluded = true;
        excludeReason = `Earned ${year}`;
      }
    }

    if (excluded) {
      excludedCount++;
    } else if (classified.category === 'gear') {
      detectedGear = true;
      detectedTitles.push(`[GEAR] ${title}`);
    } else if (classified.category === 'trivia') {
      trivia++;
      detectedTitles.push(`[TRIVIA] ${title}`);
    } else if (classified.category === 'game') {
      games++;
      detectedTitles.push(`[GAME] ${title}`);
    } else if (classified.category === 'special') {
      specialBonus++;
      detectedTitles.push(`[SPECIAL] ${title}`);
    } else {
      skillBadges++;
      detectedTitles.push(`[SKILL] ${title}`);
    }

    badges.push({
      title,
      category: classified.category,
      pointsValue: excluded ? 0 : classified.pointsValue,
      pointsLabel: excluded ? '0 pt' : classified.pointsLabel,
      earnedDate,
      imageUrl,
      verifyUrl,
      excluded,
      excludeReason,
    });
  }

  return {
    profileName,
    memberSince,
    league,
    avatarUrl,
    parsed: {
      games,
      trivia,
      skillBadges,
      specialBonus,
      duplicatesRemoved,
      excludedCount,
      detectedGear,
      detectedTitles,
      badges,
      rawMatchesCount: badgeNodes.length,
    },
  };
}

function parseJinaMarkdownFallback(content: string): {
  profileName: string;
  memberSince: string | null;
  league: string | null;
  avatarUrl: string | null;
  parsed: ParsedProfileResult;
} {
  const titleMatch = content.match(/^Title:\s*(.+?)\s*\|\s*Google/im);
  const profileName = titleMatch?.[1]?.trim() || 'Google Skills Learner';
  const memberSince = content.match(/Member since\s+(\d{4})/i)?.[1] ?? null;
  const league =
    content.match(/\b(Bronze|Silver|Gold|Diamond|Platinum|Emerald)\s+League\b/i)?.[0] ?? null;
  const avatarMatch = content.match(/https:\/\/lh3\.googleusercontent\.com\/[^\s)"']+/i);
  const avatarUrl = avatarMatch?.[0]?.replace(/=s\d+-c/i, '=s320-c') ?? null;

  // Match Jina's exact linked badge lines: [![Image N](img)](badgeUrl) Title Earned Mon DD, YYYY
  const badgeLineRegex =
    /^\[!\[[^\]]*\]\((https?:\/\/[^)]+)\)\]\((https?:\/\/[^)]+\/badges\/\d+)\)\s+(.+?)\s+Earned\s+([A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4})/gm;
  const lines: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = badgeLineRegex.exec(content)) !== null) {
    lines.push(`${m[3].trim()} || Earned ${m[4].replace(/\s+/g, ' ').trim()}`);
  }

  const parsed = parseProfileText(lines.length > 0 ? lines.join('\n') : content, 2026);
  return { profileName, memberSince, league, avatarUrl, parsed };
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  extraHeaders?: Record<string, string>
): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'text/html, text/plain;q=0.9',
        ...extraHeaders,
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchPublicProfile(
  rawUrl: string,
  onProgress?: (message: string) => void
): Promise<LiveFetchResult> {
  const normalizedUrl = normalizePublicProfileUrl(rawUrl);
  if (!normalizedUrl) {
    throw new Error(
      'Please enter a valid Google Skills public profile link (skills.google/public_profiles/... or cloudskillsboost.google/public_profiles/...).'
    );
  }

  const customProxy = import.meta.env.VITE_PROXY_URL as string | undefined;
  const routes: { label: string; url: string; timeout: number; headers?: Record<string, string> }[] = [];

  if (customProxy && customProxy.trim()) {
    const base = customProxy.trim().replace(/\/$/, '');
    routes.push({
      label: 'Profile Proxy',
      url: `${base}?url=${encodeURIComponent(normalizedUrl)}`,
      timeout: 12000,
    });
  }

  // Primary route: Jina Reader HTML mode (preserves <ql-avatar>, exact badges, modal types & dates!)
  routes.push(
    {
      label: 'Google Skills HTML Reader',
      url: `https://r.jina.ai/${normalizedUrl}`,
      timeout: 18000,
      headers: { 'X-Return-Format': 'html' },
    },
    {
      label: 'Google Skills Reader',
      url: `https://r.jina.ai/${normalizedUrl}`,
      timeout: 16000,
    },
    {
      label: 'Backup Gateway',
      url: `https://api.allorigins.win/raw?url=${encodeURIComponent(normalizedUrl)}`,
      timeout: 14000,
    }
  );

  let lastError: Error | null = null;

  for (let i = 0; i < routes.length; i++) {
    const route = routes[i];
    try {
      onProgress?.(
        i === 0 ? 'Reading your public Google Skills profile...' : 'Trying backup gateway...'
      );
      const body = await fetchWithTimeout(route.url, route.timeout, route.headers);

      if (/404:\s*page not found|profile is private|this profile is not public/i.test(body)) {
        throw new Error(
          'This profile appears to be private or does not exist. In Google Skills, turn on "Make profile public" and try again.'
        );
      }

      onProgress?.('Matching earned badges, dates & official point rules...');
      const htmlResult = parseGoogleSkillsHtml(body, 2026);
      if (htmlResult && (htmlResult.parsed.rawMatchesCount > 0 || htmlResult.avatarUrl)) {
        return {
          ...htmlResult.parsed,
          profileName: htmlResult.profileName,
          memberSince: htmlResult.memberSince,
          league: htmlResult.league,
          avatarUrl: htmlResult.avatarUrl,
          normalizedUrl,
          sourceLabel: route.label,
        };
      }

      const mdResult = parseJinaMarkdownFallback(body);
      if (mdResult.parsed.rawMatchesCount > 0) {
        return {
          ...mdResult.parsed,
          profileName: mdResult.profileName,
          memberSince: mdResult.memberSince,
          league: mdResult.league,
          avatarUrl: mdResult.avatarUrl,
          normalizedUrl,
          sourceLabel: route.label,
        };
      }

      throw new Error('No public badges were detected on this page yet.');
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Network error');
      if (/private or does not exist/i.test(error.message)) throw error;
      lastError = error;
    }
  }

  throw new Error(
    lastError?.message && !/abort|failed to fetch/i.test(lastError.message)
      ? `Couldn't read that profile right now (${lastError.message}). Make sure it's set to Public, or try again in a moment.`
      : "Couldn't reach your public Google Skills profile automatically right now. Verify the link is public and retry, or use Manual Paste below."
  );
}
