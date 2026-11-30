import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDiscoveryMovies, searchMovies } from './tmdb';

afterEach(() => vi.unstubAllGlobals());

describe('getDiscoveryMovies', () => {
  it('loads the anime TV feed from TMDb discovery', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [{ id: 1, name: 'Anime serie', original_language: 'ja', genre_ids: [16] }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await getDiscoveryMovies('on_the_air', new AbortController().signal);

    const requestUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(requestUrl.pathname).toBe('/3/discover/tv');
    expect(requestUrl.searchParams.get('with_genres')).toBe('16');
    expect(requestUrl.searchParams.get('with_original_language')).toBe('ja');
  });

  it('maps and filters TV search results to Japanese animation', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            { id: 1, name: 'Anime', first_air_date: '2024-01-01', original_language: 'ja', genre_ids: [16] },
            { id: 2, name: 'Cartoon', original_language: 'en', genre_ids: [16] },
          ],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const shows = await searchMovies('anime', new AbortController().signal);

    expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe('/3/search/tv');
    expect(shows).toEqual([expect.objectContaining({ id: 1, title: 'Anime', release_date: '2024-01-01' })]);
  });
});
