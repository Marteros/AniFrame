import type { TmdbCastMember, TmdbMovie, TmdbMovieDetails, TmdbSeasonDetails } from '@/types';

const API_ROOT = 'https://aniframe-proxy.levonmarteros.workers.dev/3';
const IMAGE_ROOT = 'https://image.tmdb.org/t/p';
type TvResult = TmdbMovie & {
  name: string;
  first_air_date?: string;
  original_language?: string;
  next_episode_to_air?: { air_date?: string } | null;
};

function normalizeShow(show: TvResult): TmdbMovie {
  return { ...show, title: show.name, release_date: show.first_air_date, next_air_date: show.next_episode_to_air?.air_date };
}

export class TmdbError extends Error {
  constructor(
    message: string,
    readonly kind: 'network' | 'request',
  ) {
    super(message);
    this.name = 'TmdbError';
  }
}

async function requestJson<T>(
  url: URL,
  signal: AbortSignal,
  networkMessage: string,
  requestMessage: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new TmdbError(networkMessage, 'network');
  }

  if (!response.ok) {
    if (response.status === 429) throw new TmdbError('Too many requests. Please try again in a moment.', 'request');
    throw new TmdbError(requestMessage, 'request');
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new TmdbError(requestMessage, 'request');
  }
}

function animeOnly(shows: TmdbMovie[]) {
  return shows.filter((show) => show.id && show.title && show.genre_ids?.includes(16) && show.original_language === 'ja');
}

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function searchMovies(query: string, signal: AbortSignal): Promise<TmdbMovie[]> {
  const url = new URL(`${API_ROOT}/search/tv`);
  url.searchParams.set('query', query);
  url.searchParams.set('include_adult', 'false');
  url.searchParams.set('language', 'en-US');
  url.searchParams.set('page', '1');

  const payload = await requestJson<{ results?: TvResult[] }>(
    url,
    signal,
    'Check your internet connection and try again.',
    'Anime suggestions are temporarily unavailable.',
  );
  return animeOnly((payload.results || []).map(normalizeShow));
}

export type DiscoveryCategory = 'trending' | 'top_rated' | 'on_the_air';

async function getTrendingAnime(window: 'day' | 'week', signal: AbortSignal): Promise<TmdbMovie[]> {
  const url = new URL(`${API_ROOT}/trending/tv/${window}`);
  url.searchParams.set('language', 'en-US');
  const payload = await requestJson<{ results?: TvResult[] }>(
    url,
    signal,
    'Discover is unavailable without an internet connection.',
    'Anime recommendations are temporarily unavailable.',
  );
  return animeOnly((payload.results || []).map(normalizeShow));
}

export async function getDiscoveryMovies(
  category: DiscoveryCategory,
  signal: AbortSignal,
  genreId?: number,
  page = 1,
): Promise<TmdbMovie[]> {
  if (category === 'trending' && genreId === undefined) {
    const [weekly, daily] = await Promise.all([
      getTrendingAnime('week', signal),
      getTrendingAnime('day', signal),
    ]);
    const results = [...weekly];
    const seen = new Set(results.map((show) => show.id));
    for (const show of daily) {
      if (!seen.has(show.id)) {
        results.push(show);
        seen.add(show.id);
      }
    }

    // TMDB's trending charts are global and cannot be filtered by anime. Fill a
    // short chart with anime popularity results, keeping actual trends first.
    if (results.length < 12) {
      const fallbackUrl = new URL(`${API_ROOT}/discover/tv`);
      fallbackUrl.searchParams.set('with_genres', '16');
      fallbackUrl.searchParams.set('with_original_language', 'ja');
      fallbackUrl.searchParams.set('sort_by', 'popularity.desc');
      fallbackUrl.searchParams.set('language', 'en-US');
      fallbackUrl.searchParams.set('page', '1');
      const fallback = await requestJson<{ results?: TvResult[] }>(
        fallbackUrl,
        signal,
        'Discover is unavailable without an internet connection.',
        'Anime recommendations are temporarily unavailable.',
      );
      for (const show of animeOnly((fallback.results || []).map(normalizeShow))) {
        if (results.length >= 12) break;
        if (!seen.has(show.id)) {
          results.push(show);
          seen.add(show.id);
        }
      }
    }
    return results;
  }

  let url: URL;
  if (genreId !== undefined) {
    url = new URL(`${API_ROOT}/discover/tv`);
    url.searchParams.set('with_genres', genreId === 16 ? '16' : `16,${genreId}`);
    url.searchParams.set('with_original_language', 'ja');
    url.searchParams.set('sort_by', category === 'top_rated' ? 'vote_average.desc' : 'popularity.desc');
    if (category === 'top_rated') url.searchParams.set('vote_count.gte', '200');
    url.searchParams.set('include_adult', 'false');
  } else if (category === 'trending') {
    url = new URL(`${API_ROOT}/trending/tv/week`);
  } else {
    url = new URL(`${API_ROOT}/discover/tv`);
    url.searchParams.set('with_genres', '16');
    url.searchParams.set('with_original_language', 'ja');
    url.searchParams.set('sort_by', category === 'top_rated' ? 'vote_average.desc' : 'popularity.desc');
    if (category === 'top_rated') url.searchParams.set('vote_count.gte', '50');
    if (category === 'on_the_air') {
      const start = new Date();
      const daysSinceMonday = (start.getDay() + 6) % 7;
      start.setDate(start.getDate() - daysSinceMonday);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      url.searchParams.set('air_date.gte', localDate(start));
      url.searchParams.set('air_date.lte', localDate(end));
      url.searchParams.set('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }
  url.searchParams.set('language', 'en-US');
  if (category !== 'trending') url.searchParams.set('page', String(page));

  const payload = await requestJson<{ results?: TvResult[] }>(
    url,
    signal,
    'Discover is unavailable without an internet connection.',
    'Anime recommendations are temporarily unavailable.',
  );
  return animeOnly((payload.results || []).map(normalizeShow));
}

export interface RandomMovieCriteria {
  genreId?: number;
  minRating?: number;
  fromYear?: number;
  toYear?: number;
}

function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

export async function getRandomDiscoveryMovie(
  criteria: RandomMovieCriteria,
  isExcluded: (movie: TmdbMovie) => boolean,
  signal: AbortSignal,
  avoidIds: ReadonlySet<number> = new Set(),
): Promise<TmdbMovie | null> {
  const base = new URL(`${API_ROOT}/discover/tv`);
  base.searchParams.set('with_genres', '16');
  base.searchParams.set('with_original_language', 'ja');
  base.searchParams.set('include_adult', 'false');
  base.searchParams.set('language', 'en-US');
  base.searchParams.set('sort_by', 'vote_average.desc');
  base.searchParams.set('vote_count.gte', String(criteria.minRating ? 100 : 50));
  if (criteria.genreId) base.searchParams.set('with_genres', criteria.genreId === 16 ? '16' : `16,${criteria.genreId}`);
  if (criteria.minRating) base.searchParams.set('vote_average.gte', String(criteria.minRating));
  if (criteria.fromYear) base.searchParams.set('first_air_date.gte', `${criteria.fromYear}-01-01`);
  if (criteria.toYear) base.searchParams.set('first_air_date.lte', `${criteria.toYear}-12-31`);

  const fetchPage = async (page: number) => {
    const url = new URL(base);
    url.searchParams.set('page', String(page));
    return await requestJson<{ results?: TvResult[]; total_pages?: number }>(
      url,
      signal,
      'Check your internet connection and try again.',
      'Could not fetch a random anime series.',
    );
  };

  const isUsable = (movie: TmdbMovie) => movie.id && movie.title && !isExcluded(movie);

  const first = await fetchPage(1);
  const totalPages = Math.max(1, Math.min(first.total_pages || 1, 500));
  const pageCache = new Map<number, { results?: TvResult[]; total_pages?: number }>([[1, first]]);
  const getPage = async (page: number) => {
    const cached = pageCache.get(page);
    if (cached) return cached;
    const payload = await fetchPage(page);
    pageCache.set(page, payload);
    return payload;
  };
  const pickFrom = (movies: TmdbMovie[], avoidRecent: boolean) => {
    const usable = animeOnly(movies).filter(isUsable);
    const preferred = avoidRecent ? usable.filter((movie) => !avoidIds.has(movie.id)) : usable;
    const pool = preferred.length ? preferred : usable;
    return pool.length ? pool[randomInt(pool.length)] : null;
  };

  if (totalPages === 1) {
    return pickFrom(first.results || [], true);
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const page = 1 + randomInt(totalPages);
    const payload = await getPage(page);
    const pick = pickFrom(payload.results || [], true);
    if (pick) return pick;
  }

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const page = 1 + randomInt(totalPages);
    const payload = await getPage(page);
    const pick = pickFrom(payload.results || [], false);
    if (pick) return pick;
  }

  return pickFrom(first.results || [], false);
}

export async function getMovieDetails(id: number, signal: AbortSignal): Promise<TmdbMovieDetails> {
  const url = new URL(`${API_ROOT}/tv/${id}`);
  url.searchParams.set('language', 'en-US');
  url.searchParams.set('append_to_response', 'videos');
  const details = await requestJson<TmdbMovieDetails & { name: string; first_air_date?: string; episode_run_time?: number[] }>(
    url,
    signal,
    'Series details could not be fetched right now. Check your internet connection.',
    'Series details are temporarily unavailable.',
  );
  return {
    ...details,
    title: details.name,
    release_date: details.first_air_date,
    next_air_date: details.next_episode_to_air?.air_date,
    runtime: details.episode_run_time?.[0],
  };
}

export async function getMovieCast(id: number, signal: AbortSignal): Promise<TmdbCastMember[]> {
  const url = new URL(`${API_ROOT}/tv/${id}/credits`);
  url.searchParams.set('language', 'en-US');
  const payload = await requestJson<{ cast?: TmdbCastMember[] }>(
    url,
    signal,
    'Cast could not be fetched. Check your internet connection.',
    'Cast could not be fetched.',
  );
  return (payload.cast || []).map((actor, i) => ({ ...actor, order: actor.order ?? i })).sort((a, b) => a.order - b.order);
}

export async function getSeasonDetails(id: number, season: number, signal: AbortSignal): Promise<TmdbSeasonDetails> {
  const url = new URL(`${API_ROOT}/tv/${id}/season/${season}`);
  url.searchParams.set('language', 'en-US');
  return requestJson<TmdbSeasonDetails>(
    url,
    signal,
    'Episodes could not be loaded. Check your internet connection.',
    'Episode information is temporarily unavailable.',
  );
}

export async function getActorMovieCredits(id: number, signal: AbortSignal): Promise<TmdbMovie[]> {
  const url = new URL(`${API_ROOT}/person/${id}/tv_credits`);
  url.searchParams.set('language', 'en-US');
  const payload = await requestJson<{ cast?: TvResult[] }>(
    url,
    signal,
    'This voice actor’s series could not be fetched. Check your internet connection.',
    'This voice actor’s series could not be fetched.',
  );
  return (payload.cast || []).map(normalizeShow)
    .filter((show) => show.genre_ids?.includes(16) && show.original_language === 'ja')
    .sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''));
}

export function tmdbPoster(path: string | null | undefined, size = 'w342'): string | undefined {
  return path ? `${IMAGE_ROOT}/${size}${path}` : undefined;
}

export function tmdbBackdrop(path: string | null | undefined, size = 'w1280'): string | undefined {
  return path ? `${IMAGE_ROOT}/${size}${path}` : undefined;
}
