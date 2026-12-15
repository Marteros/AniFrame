export type MovieStatus = 'plan' | 'watching' | 'on_hold' | 'completed' | 'dropped';
export type MovieRating = 1 | 2 | 3 | 4 | 5;

export interface Movie {
  id: string;
  tmdbId?: number;
  title: string;
  year?: string;
  releaseDate?: string;
  nextAirDate?: string;
  status: MovieStatus;
  season?: number;
  episode?: number;
  watchedEpisodes?: Record<string, number[]>;
  rating?: MovieRating;
  note?: string;
  posterPath?: string;
  palette: number;
  addedAt: number;
  watchedAt?: number;
  runtime?: number;
  genres?: string[];
}

export interface StoredCollectionV2 {
  schemaVersion: 2;
  movies: Movie[];
}

export interface TmdbMovie {
  id: number;
  title: string;
  original_language?: string;
  release_date?: string;
  poster_path?: string | null;
  overview?: string;
  vote_average?: number;
  genre_ids?: number[];
  next_air_date?: string;
}

export interface TmdbMovieDetails extends TmdbMovie {
  overview?: string;
  tagline?: string;
  runtime?: number | null;
  genres?: Array<{ id: number; name: string }>;
  vote_average?: number;
  backdrop_path?: string | null;
  videos?: { results?: TmdbVideo[] };
  next_episode_to_air?: { air_date?: string } | null;
  next_air_date?: string;
  seasons?: TmdbSeasonSummary[];
}

export interface TmdbSeasonSummary {
  season_number: number;
  name: string;
  episode_count: number;
  air_date?: string | null;
}

export interface TmdbSeasonEpisode {
  id: number;
  episode_number: number;
  name: string;
  air_date?: string | null;
  runtime?: number | null;
}

export interface TmdbSeasonDetails {
  season_number: number;
  name: string;
  episodes: TmdbSeasonEpisode[];
}

export interface TmdbVideo {
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path?: string | null;
  order: number;
}

export interface MovieDraft {
  title: string;
  year: string;
  releaseDate?: string;
  nextAirDate?: string;
  status: MovieStatus;
  season?: number;
  episode?: number;
  watchedEpisodes?: Record<string, number[]>;
  rating?: MovieRating;
  note: string;
  tmdbId?: number;
  posterPath?: string;
  watchedAt?: string;
  runtime?: number;
  genres?: string[];
}

export type SearchState = 'idle' | 'loading' | 'success' | 'empty' | 'error' | 'offline';
