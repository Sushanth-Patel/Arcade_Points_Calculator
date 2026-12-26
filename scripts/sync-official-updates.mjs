import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_FILE = path.join(ROOT, 'public', 'data', 'official-updates.json');
const SITEMAP_FILE = path.join(ROOT, 'public', 'sitemap.xml');

const DISCOURSE_BASE = 'https://discuss.google.dev';
const ARCADE_CATEGORY_ID = 172;
const CATEGORY_JSON_URL = `${DISCOURSE_BASE}/c/${ARCADE_CATEGORY_ID}.json?order=created`;
const USER_AGENT = 'ArcadePointsCalculator-OfficialSync/1.0 (+https://sushanth-patel.github.io/arcade-points-calculator/)';

const SITE_CHECKS = [
  { id: 'forum', label: 'Google Skills Arcade Forum', url: `${DISCOURSE_BASE}/c/${ARCADE_CATEGORY_ID}` },
  { id: 'arcade', label: 'Official Arcade Portal', url: 'https://go.cloudskillsboost.google/arcade' },
  { id: 'facilitator', label: 'Facilitator Portal', url: 'https://rsvp.withgoogle.com/events/arcade-facilitator/home' },
  { id: 'skills', label: 'Google Skills', url: 'https://www.skills.google/' },
];

function stripHtml(html = '') {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&hellip;/gi, '…')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyTopic(title, text) {
  const hay = `${title} ${text}`.toLowerCase();
  if (/swag drop/i.test(title)) return 'Swag Drop';
  if (/facilitator|milestone/i.test(hay)) return 'Facilitator';
  if (/build-a-thon|ai agent|gear|hackathon|arena/i.test(hay)) return 'Build-a-thon & AI';
  if (/tier|waterfall|prize counter|points|address|rules|trooper|ranger|champion|legend/i.test(hay)) {
    return 'Tiers & Rules';
  }
  return 'Announcement';
}

function detectTierTags(title, text) {
  const hay = `${title} ${text}`.toLowerCase();
  const tags = [];
  if (/\btrooper\b/.test(hay)) tags.push('Trooper');
  if (/\branger\b/.test(hay)) tags.push('Ranger');
  if (/\bchampion\b/.test(hay)) tags.push('Champion');
  if (/\blegend\b/.test(hay)) tags.push('Legend');
  return tags;
}

async function fetchJson(url, timeoutMs = 15000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function checkSiteStatus(site) {
  try {
    const res = await fetch(site.url, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(10000),
    });
    return {
      ...site,
      ok: res.ok || (res.status >= 200 && res.status < 400),
      status: res.status,
    };
  } catch {
    return { ...site, ok: false, status: 0 };
  }
}

async function run() {
  console.log('Fetching official Google Skills Arcade category feed...');
  const catData = await fetchJson(CATEGORY_JSON_URL);
  const rawTopics = catData?.topic_list?.topics ?? [];
  const usersById = new Map((catData?.users ?? []).map((u) => [u.id, u]));

  // Sort strictly by newest created first, keeping up to 20 official topics
  const sortedTopics = [...rawTopics]
    .filter((t) => t && t.id && t.title && t.slug)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 20);

  const announcements = [];
  const limit = 16;

  for (let i = 0; i < Math.min(sortedTopics.length, limit); i++) {
    const topic = sortedTopics[i];
    let excerpt = stripHtml(topic.excerpt || '');
    let imageUrl = topic.image_url || null;
    let author = 'Google Skills Arcade';
    let fullText = '';

    // Lookup original poster from category payload if present
    const origPoster = topic.posters?.find((p) => (p.description || '').includes('Original Poster'));
    if (origPoster && usersById.has(origPoster.user_id)) {
      author = usersById.get(origPoster.user_id).username || author;
    }

    // Fetch topic details for clean official excerpt, image_url & author
    try {
      const detail = await fetchJson(`${DISCOURSE_BASE}/t/${topic.id}.json`, 12000);
      const firstPost = detail?.post_stream?.posts?.[0];
      if (firstPost) {
        author = firstPost.name || firstPost.username || author;
        fullText = stripHtml(firstPost.cooked || '');
        if (!excerpt || excerpt.length < 40) {
          excerpt = fullText.slice(0, 240) + (fullText.length > 240 ? '…' : '');
        }
      }
      if (!imageUrl && detail?.image_url) {
        imageUrl = detail.image_url;
      }
    } catch (err) {
      console.warn(`Skipped detail fetch for topic ${topic.id}: ${err.message}`);
    }

    const category = classifyTopic(topic.title, fullText || excerpt);
    const tierTags = detectTierTags(topic.title, fullText || excerpt);

    announcements.push({
      id: topic.id,
      title: topic.title.trim(),
      excerpt: excerpt.trim(),
      url: `${DISCOURSE_BASE}/t/${topic.slug}/${topic.id}`,
      createdAt: topic.created_at,
      category,
      tierTags,
      imageUrl,
      author,
      pinned: Boolean(topic.pinned),
      views: Number(topic.views || 0),
    });
  }

  const swagDrops = announcements.filter((a) => a.category === 'Swag Drop').slice(0, 10);

  console.log('Checking official Google Arcade site statuses...');
  const siteChecks = await Promise.all(SITE_CHECKS.map(checkSiteStatus));

  // Read previous file to skip timestamp-only churn in git commits
  let previous = null;
  try {
    previous = JSON.parse(await fs.readFile(OUT_FILE, 'utf8'));
  } catch {
    previous = null;
  }

  const contentSignature = (obj) =>
    JSON.stringify({
      announcements: (obj?.announcements || []).map((a) => ({
        id: a.id,
        title: a.title,
        excerpt: a.excerpt,
        imageUrl: a.imageUrl,
        category: a.category,
        tierTags: a.tierTags,
      })),
    });

  const nextCore = {
    sourceLabel: 'Official Google Developer Forums (discuss.google.dev)',
    sourceUrl: `${DISCOURSE_BASE}/c/${ARCADE_CATEGORY_ID}`,
    syncIntervalHours: 6,
    announcements,
    swagDrops,
    siteChecks,
  };

  const changed = !previous || contentSignature(previous) !== contentSignature(nextCore);

  const payload = {
    lastSyncedAt: changed ? new Date().toISOString() : previous.lastSyncedAt,
    latestPostDate: announcements[0]?.createdAt ?? null,
    ...nextCore,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  // Keep sitemap.xml <lastmod> fresh whenever new official Arcade news arrives
  if (changed && announcements[0]?.createdAt) {
    try {
      const sitemap = await fs.readFile(SITEMAP_FILE, 'utf8');
      const today = new Date().toISOString().slice(0, 10);
      const updated = sitemap.replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${today}</lastmod>`);
      if (updated !== sitemap) {
        await fs.writeFile(SITEMAP_FILE, updated, 'utf8');
        console.log(`Updated sitemap.xml <lastmod> to ${today}`);
      }
    } catch (err) {
      console.warn(`Could not update sitemap.xml: ${err.message}`);
    }
  }

  console.log(
    changed
      ? `✅ Synced ${announcements.length} official announcements (${swagDrops.length} swag drops). Content changed.`
      : `ℹ️ Checked ${announcements.length} official announcements. No new changes.`
  );
}

run().catch((err) => {
  console.error('❌ Official sync failed:', err);
  process.exit(1);
});
