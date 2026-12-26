/**
 * Optional Cloudflare Worker proxy for zero-rate-limit first-party
 * Google Skills public profile extraction on GitHub Pages.
 *
 * Deploy free with `wrangler deploy`, then set:
 *   VITE_PROXY_URL=https://your-worker.your-subdomain.workers.dev
 *
 * Strictly restricted to read-only GET requests for public Google Skills profile URLs.
 */

const ALLOWED_HOSTS = new Set([
  'www.skills.google',
  'skills.google',
  'www.cloudskillsboost.google',
  'cloudskillsboost.google',
]);

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'public, max-age=300',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    const reqUrl = new URL(request.url);
    const targetParam = reqUrl.searchParams.get('url');
    if (!targetParam) {
      return new Response('Missing ?url parameter', { status: 400, headers: corsHeaders });
    }

    let targetUrl;
    try {
      targetUrl = new URL(targetParam);
    } catch {
      return new Response('Invalid URL', { status: 400, headers: corsHeaders });
    }

    if (
      !ALLOWED_HOSTS.has(targetUrl.hostname) ||
      !/^\/public_profiles\/[a-zA-Z0-9-]+/.test(targetUrl.pathname)
    ) {
      return new Response('Only public Google Skills profile URLs are allowed', {
        status: 403,
        headers: corsHeaders,
      });
    }

    const upstream = await fetch(targetUrl.toString(), {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ArcadePointsCalculator-ProfileReader/1.0)',
        Accept: 'text/html',
      },
    });

    const html = await upstream.text();
    return new Response(html, {
      status: upstream.status,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  },
};
