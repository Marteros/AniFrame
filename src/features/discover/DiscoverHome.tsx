import type { Movie, TmdbMovie } from '@/types';
import { findMovie } from '@/lib/movie';
import { tmdbBackdrop, tmdbPoster } from '@/services/tmdb';

interface Props {
  collection: Movie[];
  spotlight?: TmdbMovie;
  loading: boolean;
  canRotate: boolean;
  onNextSpotlight(): void;
  onOpen(movie: TmdbMovie): void;
  onAdd(movie: TmdbMovie, status: 'plan' | 'watching'): void;
  onOpenSaved(movie: Movie): void;
  onViewWatching(): void;
}

function watchedEpisodeCount(movie: Movie) {
  return Object.values(movie.watchedEpisodes || {}).reduce((total, episodes) => total + episodes.length, 0);
}

export function DiscoverHome({
  collection,
  spotlight,
  loading,
  canRotate,
  onNextSpotlight,
  onOpen,
  onAdd,
  onOpenSaved,
  onViewWatching,
}: Props) {
  const watching = collection.filter((movie) => movie.status === 'watching');
  const savedSpotlight =
    spotlight &&
    findMovie(collection, {
      tmdbId: spotlight.id,
      title: spotlight.title,
      year: spotlight.release_date?.slice(0, 4),
    });
  const backdrop = tmdbBackdrop(spotlight?.backdrop_path) || tmdbBackdrop(spotlight?.poster_path);

  return (
    <>
      {spotlight ? (
        <section className="discover-spotlight" aria-labelledby="spotlight-title">
          {backdrop && (
            <div
              className="discover-spotlight-image"
              aria-hidden="true"
              style={{ backgroundImage: `url("${backdrop}")` }}
            />
          )}
          {canRotate && (
            <button
              className="discover-spotlight-next"
              type="button"
              aria-label="Show another trending anime"
              onClick={onNextSpotlight}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2" />
              </svg>
              <span>Next anime</span>
            </button>
          )}
          <div className="discover-spotlight-copy">
            <p className="discover-kicker">Trending anime</p>
            <h2 id="spotlight-title" aria-live="polite">{spotlight.title}</h2>
            <div className="discover-spotlight-meta">
              {spotlight.release_date?.slice(0, 4) && <span>{spotlight.release_date.slice(0, 4)}</span>}
              {typeof spotlight.vote_average === 'number' && spotlight.vote_average > 0 && (
                <span>★ {spotlight.vote_average.toFixed(1)}</span>
              )}
            </div>
            <p className="discover-spotlight-overview">
              {spotlight.overview || 'Open the series to explore its seasons and episodes.'}
            </p>
            <div className="discover-spotlight-actions">
              <button
                className="discover-spotlight-primary"
                type="button"
                onClick={() => (savedSpotlight ? onOpen(spotlight) : onAdd(spotlight, 'watching'))}
              >
                {savedSpotlight ? 'Open series' : 'Start watching'}
              </button>
              {savedSpotlight?.status !== 'plan' && !savedSpotlight && (
                <button className="discover-spotlight-secondary" type="button" onClick={() => onAdd(spotlight, 'plan')}>
                  Add to plan
                </button>
              )}
              {savedSpotlight?.status === 'plan' && (
                <button
                  className="discover-spotlight-secondary"
                  type="button"
                  onClick={() => onAdd(spotlight, 'watching')}
                >
                  Move to watching
                </button>
              )}
            </div>
          </div>
        </section>
      ) : loading ? (
        <div
          className="discover-spotlight discover-spotlight-skeleton"
          role="status"
          aria-label="Loading anime spotlight"
        >
          <span />
          <i />
          <i />
        </div>
      ) : (
        <section className="discover-spotlight discover-spotlight-empty" aria-labelledby="spotlight-title">
          <div className="discover-spotlight-copy">
            <p className="discover-kicker">Your anime library</p>
            <h2 id="spotlight-title">Find your next series</h2>
            <p className="discover-spotlight-overview">
              Explore current anime, save a series for later, or start tracking episodes.
            </p>
          </div>
        </section>
      )}

      {watching.length > 0 && (
        <section className="continue-section" aria-labelledby="continue-title">
          <div className="discover-section-heading">
            <div>
              <p className="discover-kicker">Your collection</p>
              <h2 id="continue-title">Pick up where you left off</h2>
            </div>
            <button type="button" onClick={onViewWatching}>
              View watching
            </button>
          </div>
          <div className="continue-rail">
            {watching.slice(0, 5).map((movie) => {
              const poster = tmdbPoster(movie.posterPath, 'w185');
              const count = watchedEpisodeCount(movie);
              return (
                <button className="continue-card" key={movie.id} type="button" onClick={() => onOpenSaved(movie)}>
                  <span className="continue-poster">
                    {poster ? (
                      <img src={poster} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <span aria-hidden="true">{movie.title.slice(0, 1)}</span>
                    )}
                    <span className="continue-play" aria-hidden="true">
                      ▶
                    </span>
                  </span>
                  <span className="continue-copy">
                    <strong>{movie.title}</strong>
                    <span>
                      {movie.season ? `Season ${movie.season}` : 'Watching'}
                      {movie.episode ? ` · Episode ${movie.episode}` : ''}
                    </span>
                    {count > 0 && (
                      <span className="continue-count">
                        {count} {count === 1 ? 'episode' : 'episodes'} logged
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
