import type { Config } from '@netlify/functions';

const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search';

export default async function handler(request: Request) {
  try {
    const requestUrl = new URL(request.url);
    const searchUrl = new URL(ITUNES_SEARCH_URL);
    const term = requestUrl.searchParams.get('term')?.trim() || 'beatles';
    const requestedLimit = Number(requestUrl.searchParams.get('limit'));
    const limit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 50)
      : 50;

    searchUrl.searchParams.set('term', term);
    searchUrl.searchParams.set('entity', 'song');
    searchUrl.searchParams.set('limit', String(limit));

    const response = await fetch(searchUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`iTunes returned ${response.status}`);
    }

    const data = await response.json();
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
    });
  } catch (error) {
    console.error('iTunes proxy failed', error);
    return Response.json(
      { message: 'The iTunes catalog is temporarily unavailable.' },
      { status: 502 },
    );
  }
}

export const config: Config = {
  path: '/api/itunes/search',
  method: 'GET',
};
