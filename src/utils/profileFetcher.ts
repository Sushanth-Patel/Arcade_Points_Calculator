import { parseProfileText, type ParsedProfileResult } from './calculator';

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
    // Normalize to Google's current canonical domain (www.skills.google)
    return `https://www.skills.google/public_profiles/${match[1]}`;
  } catch {
    return null;
  }
}

function extractMetadataFromText(content: string): {
  profileName: string;
  memberSince: string | null;
  league: string | null;
  avatarUrl: string | null;
  badgeText: string;
} {
  let profileName = 'Google Skills Learner';
  let memberSince: string | null = null;
  let league: string | null = null;
  let avatarUrl: string | null = null;
  let badgeText = content;

  const leagueRegex = /\b(Bronze|Silver|Gold|Diamond|Platinum|Emerald)\s+League\b/i;

  // Handle HTML responses (from custom Worker or direct HTML proxy)
  if (/<html[\s\S]*>|<!doctype/i.test(content) || /class="[^"]*profile-badge/i.test(content)) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(content, 'text/html');
      const nameNode =
        doc.querySelector('h1.ql-display-small') ||
        doc.querySelector('h1') ||
        doc.querySelector('.profile-header h2');
      if (nameNode?.textContent?.trim()) {
        profileName = nameNode.textContent.replace(/\s+/g, ' ').trim();
      }
      const memberMatch = doc.body.textContent?.match(/Member since\s+(\d{4})/i);
      if (memberMatch) memberSince = memberMatch[1];

      const leagueMatch = doc.body.textContent?.match(leagueRegex);
      if (leagueMatch) league = `${leagueMatch[1]} League`;

      const avatarImg = doc.querySelector<HTMLImageElement>(
        '.profile-avatar img, ql-avatar img, img[alt*="avatar" i], img[src*="googleusercontent.com"]'
      );
      if (avatarImg?.src) avatarUrl = avatarImg.src;

      const badgeNodes = doc.querySelectorAll('.profile-badge');
      if (badgeNodes.length > 0) {
        const titles: string[] = [];
        badgeNodes.forEach((node) => {
          const titleEl = node.querySelector('.ql-title-medium, h3, h4, span');
          const txt = titleEl?.textContent?.replace(/\s+/g, ' ').trim();
          if (txt && txt.length >= 5) titles.push(txt);
        });
        if (titles.length > 0) badgeText = titles.join('\n');
      }
    } catch {
      // Fall through to markdown parser
    }
  } else {
    // Handle Markdown responses (from Jina Reader)
    const titleMatch = content.match(/^Title:\s*(.+?)\s*\|\s*Google/im);
    if (titleMatch?.[1]) {
      profileName = titleMatch[1].trim();
    } else {
      const h1Match = content.match(/^#\s+([^\n]+)/m);
      if (h1Match?.[1] && !/google skills|sign in|404/i.test(h1Match[1])) {
        profileName = h1Match[1].trim();
      }
    }

    const memberMatch = content.match(/Member since\s+(\d{4})/i);
    if (memberMatch) memberSince = memberMatch[1];

    const leagueMatch = content.match(leagueRegex);
    if (leagueMatch) league = `${leagueMatch[1]} League`;

    const imgMatch = content.match(/!\[[^\]]*\]\((https:\/\/lh3\.googleusercontent\.com\/[^)]+)\)/i);
    if (imgMatch?.[1]) avatarUrl = imgMatch[1];

    // Extract badge headings / links cleanly from Jina Markdown
    const lines = content.split(/\r?\n/);
    const extractedBadges: string[] = [];
    let inMarkdownBody = false;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (/^Markdown Content:/i.test(line)) {
        inMarkdownBody = true;
        continue;
      }
      if (!inMarkdownBody && /^Title:|^URL Source:|^Final URL:/i.test(line)) continue;
      if (!line) continue;

      // Skip navigation / footer chrome & earned-date lines
      if (
        /^(skip to|sign in|refresh page|privacy|terms|about|report abuse|cookie|member since|league|points|earned\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\d+\s*(points?|pts?|badges?)$|view badge|learn more|share|profile)/i.test(
          line
        )
      ) {
        continue;
      }
      if (/^!\[|^\[?\d+\]?$|^[-*=]{3,}$/.test(line)) continue;

      // Extract text from markdown link e.g. [Prompt Design in Vertex AI](https://...)
      const linkMatch = line.match(/^\[([^\]]{6,120})\]\((https?:\/\/[^)]+)\)/);
      if (linkMatch) {
        const label = linkMatch[1].trim();
        const href = linkMatch[2].toLowerCase();
        if (
          href.includes('/public_profiles/') &&
          (href.includes('/badges/') || href.includes('/quests/') || label.length >= 10)
        ) {
          extractedBadges.push(label);
        }
        continue;
      }

      // Extract markdown headings that represent badge titles
      const headingMatch = line.match(/^#{2,4}\s+(.{6,120})$/);
      if (headingMatch) {
        const hText = headingMatch[1].replace(/\[|\]|\([^)]*\)/g, '').trim();
        if (
          !/^(earned badges|skill badges|badges|certificates|achievements|404:|page not found|google skills|public profile)/i.test(
            hText
          )
        ) {
          extractedBadges.push(hText);
        }
      }
    }

    if (extractedBadges.length > 0) {
      badgeText = extractedBadges.join('\n');
    }
  }

  return { profileName, memberSince, league, avatarUrl, badgeText };
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'text/plain, text/html, application/json;q=0.9' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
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
  const routes: { label: string; url: string; timeout: number }[] = [];

  if (customProxy && customProxy.trim()) {
    const base = customProxy.trim().replace(/\/$/, '');
    routes.push({
      label: 'Profile Proxy',
      url: `${base}?url=${encodeURIComponent(normalizedUrl)}`,
      timeout: 12000,
    });
  }

  routes.push(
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
        i === 0 ? 'Connecting to your public Google Skills profile...' : 'Trying backup gateway...'
      );
      const body = await fetchWithTimeout(route.url, route.timeout);

      if (/404:\s*page not found|profile is private|this profile is not public/i.test(body)) {
        throw new Error(
          'This profile appears to be private or does not exist. In Google Skills, turn on "Make profile public" and try again.'
        );
      }

      onProgress?.('Reading earned badges & filtering duplicates...');
      const meta = extractMetadataFromText(body);
      const parsed = parseProfileText(meta.badgeText);

      // Ignore empty/chrome-only responses
      if (parsed.rawMatchesCount === 0 && !meta.profileName.includes('Learner')) {
        return {
          ...parsed,
          profileName: meta.profileName,
          memberSince: meta.memberSince,
          league: meta.league,
          avatarUrl: meta.avatarUrl,
          normalizedUrl,
          sourceLabel: route.label,
        };
      }

      if (parsed.rawMatchesCount === 0) {
        throw new Error('No public badges were detected on this page yet.');
      }

      return {
        ...parsed,
        profileName: meta.profileName,
        memberSince: meta.memberSince,
        league: meta.league,
        avatarUrl: meta.avatarUrl,
        normalizedUrl,
        sourceLabel: route.label,
      };
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Network error');
      // Don't retry if the profile itself is private/404
      if (/private or does not exist/i.test(error.message)) {
        throw error;
      }
      lastError = error;
    }
  }

  throw new Error(
    lastError?.message && !/abort|failed to fetch/i.test(lastError.message)
      ? `Couldn't read that profile right now (${lastError.message}). Make sure it's set to Public, or try again in a moment.`
      : "Couldn't reach your public Google Skills profile automatically right now. Verify the link is public and retry, or use Manual Paste below."
  );
}
