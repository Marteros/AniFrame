import { useEffect, useMemo, useState } from 'react';
import type { Movie, TmdbSeasonDetails, TmdbSeasonSummary } from '@/types';
import { getSeasonDetails } from '@/services/tmdb';

interface Props {
  movie: Movie;
  seasons: TmdbSeasonSummary[];
  onToggleEpisode(season: number, episode: number, watched: boolean, includePrevious: boolean): void;
}

export function EpisodeTracker({ movie, seasons, onToggleEpisode }: Props) {
  const availableSeasons = seasons.filter((season) => season.season_number > 0);
  const [seasonNumber, setSeasonNumber] = useState(movie.season || availableSeasons[0]?.season_number || 1);
  const [season, setSeason] = useState<TmdbSeasonDetails>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [visibleEpisodeLimit, setVisibleEpisodeLimit] = useState(50);

  useEffect(() => {
    setSeasonNumber(movie.season || seasons.find((season) => season.season_number > 0)?.season_number || 1);
    setVisibleEpisodeLimit(50);
  }, [movie.id, movie.season, seasons]);
  const watched = useMemo(
    () => new Set(movie.watchedEpisodes?.[String(seasonNumber)] || []),
    [movie.watchedEpisodes, seasonNumber],
  );

  useEffect(() => {
    if (!movie.tmdbId || !seasons.some((item) => item.season_number === seasonNumber && item.season_number > 0)) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getSeasonDetails(movie.tmdbId, seasonNumber, controller.signal)
      .then(setSeason)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name !== 'AbortError') setError(reason.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [movie.tmdbId, seasonNumber, seasons]);

  function toggle(episode: number) {
    const currentlyWatched = watched.has(episode);
    let includePrevious = false;
    if (!currentlyWatched && episode > 1) {
      const missing = Array.from({ length: episode - 1 }, (_, index) => index + 1).filter(
        (number) => !watched.has(number),
      );
      if (missing.length) {
        includePrevious = window.confirm(
          `Mark episode ${episode} watched? Choose OK to also mark the ${missing.length} earlier episode${missing.length === 1 ? '' : 's'} as watched, or Cancel to mark only this episode.`,
        );
      }
    }
    onToggleEpisode(seasonNumber, episode, !currentlyWatched, includePrevious);
  }

  const seasonSummary = availableSeasons.find((item) => item.season_number === seasonNumber);
  const total = season?.episodes.length || seasonSummary?.episode_count || 0;
  const progress = Array.from(watched).filter((number) => number <= total).length;
  const episodes =
    season?.episodes.slice(0, visibleEpisodeLimit) ||
    Array.from({ length: Math.min(total, visibleEpisodeLimit) }, (_, index) => ({
      id: -index - 1,
      episode_number: index + 1,
      name: `Episode ${index + 1}`,
    }));

  return (
    <section className="episode-tracker" aria-labelledby="episode-tracker-title">
      <div className="episode-tracker-heading">
        <div>
          <h2 id="episode-tracker-title">Episodes</h2>
          {total > 0 && (
            <p>
              {progress} of {total} watched
            </p>
          )}
        </div>
        <label className="episode-season-picker">
          <span className="sr-only">Season</span>
          <select
            value={seasonNumber}
            onChange={(event) => {
              setSeasonNumber(Number(event.target.value));
              setVisibleEpisodeLimit(50);
            }}
          >
            {availableSeasons.map((item) => (
              <option key={item.season_number} value={item.season_number}>
                Season {item.season_number}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading && (
        <p className="episode-tracker-message" role="status">
          Loading episodes…
        </p>
      )}
      {error && (
        <p className="episode-tracker-message" role="status">
          Episode titles could not load; you can still mark episodes here.
        </p>
      )}
      {!loading && episodes.length > 0 && (
        <ol className="episode-list">
          {episodes.map((item) => {
            const isWatched = watched.has(item.episode_number);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`episode-row${isWatched ? ' watched' : ''}`}
                  aria-pressed={isWatched}
                  onClick={() => toggle(item.episode_number)}
                >
                  <span className="episode-check" aria-hidden="true">
                    {isWatched ? '✓' : ''}
                  </span>
                  <span className="episode-number">E{item.episode_number}</span>
                  <span className="episode-name">{item.name || `Episode ${item.episode_number}`}</span>
                  {'runtime' in item && typeof item.runtime === 'number' ? (
                    <span className="episode-runtime">{item.runtime} min</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {!loading && total > episodes.length && (
        <button
          className="episode-load-more"
          type="button"
          onClick={() => setVisibleEpisodeLimit((limit) => Math.min(total, limit + 50))}
        >
          Show more episodes
        </button>
      )}
      {!availableSeasons.length && (
        <p className="episode-tracker-message">No season episode data is available for this series.</p>
      )}
    </section>
  );
}
