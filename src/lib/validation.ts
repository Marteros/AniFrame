import type { Movie, MovieRating, MovieStatus } from '@/types';

function isStatus(value: unknown): value is MovieStatus | 'seen' | 'watchlist' {
  return value === 'plan' || value === 'watching' || value === 'on_hold' || value === 'completed' || value === 'dropped' || value === 'seen' || value === 'watchlist';
}

export function isMovieRating(value: unknown): value is MovieRating {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

/**
 * Normalize untrusted data (storage, backup, network) into a valid movie.
 * Returns `null` when required fields are missing.
 */
export function normalizeMovie(value: unknown): Movie | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<Omit<Movie, 'status'>> & Record<string, unknown>;
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string' || !isStatus(raw.status)) return null;
  const addedAt = typeof raw.addedAt === 'number' && Number.isFinite(raw.addedAt) ? raw.addedAt : Date.now();
  const status: MovieStatus = raw.status === 'seen' ? 'completed' : raw.status === 'watchlist' ? 'plan' : raw.status;
  const movie: Movie = {
    id: raw.id,
    title: raw.title,
    status,
    palette: typeof raw.palette === 'number' && Number.isFinite(raw.palette) ? raw.palette : 0,
    addedAt,
  };
  if (typeof raw.tmdbId === 'number' && Number.isFinite(raw.tmdbId)) movie.tmdbId = raw.tmdbId;
  if (typeof raw.year === 'string' && raw.year) movie.year = raw.year;
  if (isMovieRating(raw.rating)) movie.rating = raw.rating;
  if (typeof raw.note === 'string' && raw.note) movie.note = raw.note;
  if (typeof raw.posterPath === 'string' && raw.posterPath) movie.posterPath = raw.posterPath;
  if (typeof raw.releaseDate === 'string' && raw.releaseDate) movie.releaseDate = raw.releaseDate;
  if (typeof raw.nextAirDate === 'string' && raw.nextAirDate) movie.nextAirDate = raw.nextAirDate;
  if (typeof raw.watchedAt === 'number' && Number.isFinite(raw.watchedAt)) movie.watchedAt = raw.watchedAt;
  if (typeof raw.season === 'number' && Number.isInteger(raw.season) && raw.season > 0) movie.season = raw.season;
  if (typeof raw.episode === 'number' && Number.isInteger(raw.episode) && raw.episode > 0) movie.episode = raw.episode;
  if (raw.watchedEpisodes && typeof raw.watchedEpisodes === 'object' && !Array.isArray(raw.watchedEpisodes)) {
    const episodes = Object.fromEntries(
      Object.entries(raw.watchedEpisodes as Record<string, unknown>)
        .filter(([season]) => /^\d+$/.test(season) && Number(season) > 0)
        .map(([season, values]) => [season, Array.isArray(values) ? [...new Set(values.filter((episode): episode is number => typeof episode === 'number' && Number.isInteger(episode) && episode > 0 && episode <= 1000))].sort((a, b) => a - b) : []])
        .filter(([, values]) => Array.isArray(values) && values.length > 0),
    );
    if (Object.keys(episodes).length) movie.watchedEpisodes = episodes;
  }
  if (typeof raw.runtime === 'number' && Number.isFinite(raw.runtime) && raw.runtime > 0) movie.runtime = raw.runtime;
  if (Array.isArray(raw.genres)) {
    const genres = raw.genres.filter((genre): genre is string => typeof genre === 'string' && genre.trim().length > 0);
    if (genres.length) movie.genres = genres;
  }
  if (movie.status === 'plan' || movie.status === 'dropped') {
    delete movie.rating;
    delete movie.watchedAt;
  }
  return movie;
}

export const isMovie = (value: unknown): value is Movie => normalizeMovie(value) !== null;
