import { useCallback, useEffect, useState } from 'react';
import { useHistoryOverlay } from '@/hooks/useHistoryOverlay';
import { readOverlay } from '@/lib/overlayState';
import { findMovie } from '@/lib/movie';
import { updateWatchedEpisodes } from '@/lib/episodes';
import type { Movie, MovieStatus, TmdbCastMember, TmdbMovie } from '@/types';

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

interface CollectionApi {
  movies: Movie[];
  findById(id: string): Movie | undefined;
  addMovie(movie: Movie): boolean;
  updateMovie(id: string, movie: Movie): boolean;
  removeMovie(id: string): boolean;
  enrichMovie(
    id: string,
    patch: Partial<Pick<Movie, 'runtime' | 'genres' | 'posterPath' | 'releaseDate' | 'nextAirDate'>>,
  ): void;
}

type DetailsPayload = { movieId?: string; discovery?: TmdbMovie; actor?: TmdbCastMember; depth?: number };

export function useDetailsFlow(collection: CollectionApi) {
  const [selectedMovie, setSelectedMovie] = useState<Movie>();
  const [selectedDiscoveryMovie, setSelectedDiscoveryMovie] = useState<TmdbMovie>();
  const [historyActor, setHistoryActor] = useState<TmdbCastMember>();

  const detailsOverlay = useHistoryOverlay<DetailsPayload>({
    key: 'aniframeDetails',
    onChange: (payload) => {
      if (!payload) {
        setSelectedMovie(undefined);
        setSelectedDiscoveryMovie(undefined);
        setHistoryActor(undefined);
        return;
      }
      setHistoryActor(payload.actor);
      if (payload.discovery) {
        setSelectedDiscoveryMovie(payload.discovery);
        setSelectedMovie({
          id: `discover-${payload.discovery.id}`,
          tmdbId: payload.discovery.id,
          title: payload.discovery.title,
          year: payload.discovery.release_date?.slice(0, 4),
          releaseDate: payload.discovery.release_date || undefined,
          nextAirDate: payload.discovery.next_air_date,
          status: 'plan',
          posterPath: payload.discovery.poster_path || undefined,
          palette: 0,
          addedAt: Date.now(),
        });
        return;
      }
      if (payload.movieId) {
        const saved = collection.findById(payload.movieId);
        if (saved) {
          setSelectedDiscoveryMovie(undefined);
          setSelectedMovie(saved);
        }
      }
    },
  });

  useEffect(() => {
    const details = readOverlay(window.history.state, 'aniframeDetails') as DetailsPayload | undefined;
    setHistoryActor(details?.actor);
    if (details?.discovery) {
      setSelectedDiscoveryMovie(details.discovery);
      setSelectedMovie({
        id: `discover-${details.discovery.id}`,
        tmdbId: details.discovery.id,
        title: details.discovery.title,
        year: details.discovery.release_date?.slice(0, 4),
        releaseDate: details.discovery.release_date || undefined,
        nextAirDate: details.discovery.next_air_date,
        status: 'plan',
        posterPath: details.discovery.poster_path || undefined,
        palette: 0,
        addedAt: Date.now(),
      });
    } else if (details?.movieId) {
      const saved = collection.findById(details.movieId);
      if (saved) {
        setSelectedDiscoveryMovie(undefined);
        setSelectedMovie(saved);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function findSavedMovie(movie: TmdbMovie) {
    const year = movie.release_date?.slice(0, 4);
    return findMovie(collection.movies, { tmdbId: movie.id, title: movie.title, year });
  }

  function openMovie(movie: Movie) {
    setSelectedDiscoveryMovie(undefined);
    setHistoryActor(undefined);
    setSelectedMovie(movie);
    detailsOverlay.open({ movieId: movie.id, depth: 1 });
  }

  function openDiscoveredDetails(movie: TmdbMovie, pushHistory = false) {
    setHistoryActor(undefined);
    const updateHistory = pushHistory ? detailsOverlay.push : detailsOverlay.open;
    const currentPayload = readOverlay(window.history.state, 'aniframeDetails') as DetailsPayload | undefined;
    const depth = pushHistory ? (currentPayload?.depth ?? 1) + 1 : 1;
    const saved = findSavedMovie(movie);
    if (saved) {
      setSelectedDiscoveryMovie(undefined);
      setSelectedMovie(saved);
      updateHistory({ movieId: saved.id, depth });
    } else {
      setSelectedDiscoveryMovie(movie);
      setSelectedMovie({
        id: `discover-${movie.id}`,
        tmdbId: movie.id,
        title: movie.title,
        year: movie.release_date?.slice(0, 4),
        releaseDate: movie.release_date || undefined,
        nextAirDate: movie.next_air_date,
        status: 'plan',
        posterPath: movie.poster_path || undefined,
        palette: 0,
        addedAt: Date.now(),
      });
      updateHistory({ discovery: movie, depth });
    }
  }

  function selectDetailsActor(actor?: TmdbCastMember) {
    setHistoryActor(actor);
    const currentPayload = readOverlay(window.history.state, 'aniframeDetails') as DetailsPayload | undefined;
    const depth = currentPayload?.depth ?? 1;
    if (selectedDiscoveryMovie) {
      detailsOverlay.open({ discovery: selectedDiscoveryMovie, actor, depth });
    } else if (selectedMovie) {
      detailsOverlay.open({ movieId: selectedMovie.id, actor, depth });
    }
  }

  function closeDetails() {
    detailsOverlay.close();
  }

  function closeAllDetails() {
    const payload = readOverlay(window.history.state, 'aniframeDetails') as DetailsPayload | undefined;
    if (!payload) {
      detailsOverlay.close();
      return;
    }
    const storedDepth = payload.depth;
    const depth = typeof storedDepth === 'number' && Number.isInteger(storedDepth) && storedDepth > 0 ? storedDepth : 1;
    window.history.go(-depth);
  }

  function saveDiscoveredMovie(movie: TmdbMovie, status: MovieStatus = 'plan'): Movie | undefined {
    const existing = findSavedMovie(movie);
    if (existing) {
      if (status !== existing.status) {
        const updated: Movie = {
          ...existing,
          status,
          watchedAt: status === 'completed' ? (existing.watchedAt ?? Date.now()) : undefined,
          rating: status === 'completed' ? existing.rating : undefined,
        };
        return collection.updateMovie(existing.id, updated) ? updated : undefined;
      }
      return existing;
    }
    const saved: Movie = {
      id: createId(),
      tmdbId: movie.id,
      title: movie.title,
      year: movie.release_date?.slice(0, 4),
      releaseDate: movie.release_date || undefined,
      nextAirDate: movie.next_air_date,
      status,
      posterPath: movie.poster_path || undefined,
      palette: Math.floor(Math.random() * 8),
      addedAt: Date.now(),
      watchedAt: status === 'completed' ? Date.now() : undefined,
    };
    return collection.addMovie(saved) ? saved : undefined;
  }

  function setMovieStatusFromDetails(movie: Movie, status: MovieStatus): boolean {
    if (selectedDiscoveryMovie) {
      const saved = saveDiscoveredMovie(selectedDiscoveryMovie, status);
      if (saved) {
        setSelectedMovie(saved);
        setSelectedDiscoveryMovie(undefined);
      }
      return Boolean(saved);
    }
    const nextMovie: Movie = {
      ...movie,
      status,
      watchedAt: status === 'completed' ? (movie.watchedAt ?? Date.now()) : undefined,
      rating: status === 'completed' ? movie.rating : undefined,
    };
    if (!collection.updateMovie(movie.id, nextMovie)) return false;
    setSelectedMovie(nextMovie);
    return true;
  }

  function setMovieRatingFromDetails(movie: Movie, rating?: Movie['rating']) {
    if (movie.status !== 'completed') return;
    const nextMovie: Movie = { ...movie, rating };
    if (collection.updateMovie(movie.id, nextMovie)) setSelectedMovie(nextMovie);
  }

  function toggleWatchedEpisode(
    movie: Movie,
    season: number,
    episode: number,
    watched: boolean,
    includePrevious: boolean,
    seasonEpisodeCounts: Record<string, number>,
  ) {
    const progress = updateWatchedEpisodes(
      movie.watchedEpisodes,
      season,
      episode,
      watched,
      includePrevious,
      seasonEpisodeCounts,
    );
    const nextMovie: Movie = {
      ...movie,
      status: 'watching',
      season: progress.lastSeason,
      episode: progress.lastWatched,
      watchedEpisodes: progress.watchedEpisodes,
    };
    if (!collection.updateMovie(movie.id, nextMovie)) return false;
    setSelectedMovie(nextMovie);
    return true;
  }

  function removeMovieFromDetails(id: string): boolean {
    if (!collection.findById(id)) return false;
    return collection.removeMovie(id);
  }

  const enrichMovie = useCallback(
    (id: string, patch: Partial<Pick<Movie, 'runtime' | 'genres' | 'posterPath' | 'releaseDate' | 'nextAirDate'>>) => {
      collection.enrichMovie(id, patch);
      setSelectedMovie((current) => (current && current.id === id ? { ...current, ...patch } : current));
    },
    [collection],
  );

  return {
    selectedMovie,
    selectedDiscoveryMovie,
    historyActor,
    setSelectedMovie,
    setSelectedDiscoveryMovie,
    openMovie,
    openDiscoveredDetails,
    selectDetailsActor,
    closeDetails,
    closeAllDetails,
    findSavedMovie,
    saveDiscoveredMovie,
    setMovieStatusFromDetails,
    setMovieRatingFromDetails,
    toggleWatchedEpisode,
    removeMovieFromDetails,
    enrichMovie,
  };
}
