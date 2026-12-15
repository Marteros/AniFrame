import type { CSSProperties } from 'react';
import type { Movie } from '@/types';
import { formatReleaseLabel } from '@/lib/dates';
import { tmdbPoster } from '@/services/tmdb';

const PALETTES = [
  'linear-gradient(145deg,#46736e,#25413f 65%,#142226)',
  'linear-gradient(145deg,#a16c50,#60463c 58%,#211e1c)',
  'linear-gradient(145deg,#77816b,#435448 54%,#182320)',
  'linear-gradient(145deg,#995c5b,#543b3b 58%,#211a1d)',
  'linear-gradient(145deg,#9a8151,#5d5138 58%,#201f1b)',
  'linear-gradient(145deg,#547b80,#344e53 58%,#172226)',
  'linear-gradient(145deg,#ad7353,#68463b 55%,#211a1d)',
  'linear-gradient(145deg,#5d7967,#374b40 58%,#151f1b)',
];

function releaseLabel(value?: string) {
  return formatReleaseLabel(value);
}

interface Props {
  movie: Movie;
  view?: 'grid' | 'list';
  onEdit(movie: Movie): void;
  onDelete(id: string): void;
  onOpen(movie: Movie): void;
}

export function MovieCard({ movie, view = 'grid', onEdit, onDelete, onOpen }: Props) {
  const poster = tmdbPoster(movie.posterPath);
  const release = movie.status === 'plan' ? releaseLabel(movie.releaseDate) : '';
  if (view === 'list') {
    return (
      <article className="movie-list-item">
        <button
          className="movie-list-poster"
          style={{ '--poster': PALETTES[movie.palette % PALETTES.length] } as CSSProperties}
          type="button"
          aria-label={`View details for ${movie.title}`}
          onClick={() => onOpen(movie)}
        >
          {poster ? (
            <img
              src={poster}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(event) => event.currentTarget.remove()}
            />
          ) : (
            <span className="movie-list-poster-fallback" aria-hidden="true">
              {movie.title.slice(0, 1)}
            </span>
          )}
        </button>
        <button className="movie-list-main" type="button" onClick={() => onOpen(movie)}>
          <span className="movie-list-title">
            {movie.title}
            {movie.year ? <span className="movie-list-year"> · {movie.year}</span> : null}
          </span>
          <span className="movie-list-meta">
            {movie.status === 'watching' && (movie.season || movie.episode) ? <span>S{movie.season || '?'} · E{movie.episode || '?'}</span> : null}
            {movie.rating ? (
              <span className="card-stars" aria-label={`${movie.rating} out of 5 stars`}>
                {'★'.repeat(movie.rating)}
                {'☆'.repeat(5 - movie.rating)}
              </span>
            ) : null}
            {release ? <span className="card-release">{release}</span> : null}
            {!movie.rating && !release ? <span className="movie-list-placeholder">Series</span> : null}
          </span>
        </button>
        <div className="movie-list-actions">
          <button
            className="card-action delete"
            type="button"
            aria-label={`Remove ${movie.title}`}
            title="Remove"
            onClick={() => onDelete(movie.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
            </svg>
          </button>
          <button
            className="card-action"
            type="button"
            aria-label={`Edit ${movie.title}`}
            title="Edit"
            onClick={() => onEdit(movie)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
              <path d="m13.5 7.5 3 3" />
            </svg>
          </button>
        </div>
      </article>
    );
  }
  return (
    <article className="movie-card">
      <div className="poster-frame">
        <button
          className="poster"
          style={{ '--poster': PALETTES[movie.palette % PALETTES.length] } as CSSProperties}
          type="button"
          aria-label={`View details for ${movie.title}`}
          onClick={() => onOpen(movie)}
        >
          {poster && (
            <img
              className="poster-image"
              src={poster}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(event) => event.currentTarget.remove()}
            />
          )}
          <span className="poster-details-hint">View details</span>
        </button>
        <div className="card-actions">
          <button
            className="card-action delete"
            type="button"
            aria-label={`Remove ${movie.title}`}
            title="Remove"
            onClick={() => onDelete(movie.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
            </svg>
          </button>
          <button
            className="card-action"
            type="button"
            aria-label={`Edit ${movie.title}`}
            title="Edit"
            onClick={() => onEdit(movie)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
              <path d="m13.5 7.5 3 3" />
            </svg>
          </button>
        </div>
      </div>
      <div className="card-content">
        <div className="card-heading">
          <h2 className="card-title">{movie.title}</h2>
          {movie.year && <span className="card-year">{movie.year}</span>}
        </div>
        {(movie.rating || release || movie.status === 'watching' && (movie.season || movie.episode)) && (
          <div className="card-meta">
            {movie.status === 'watching' && (movie.season || movie.episode) && <span>S{movie.season || '?'} · E{movie.episode || '?'}</span>}
            {movie.rating ? (
              <span className="card-stars" aria-label={`${movie.rating} out of 5 stars`}>
                {'★'.repeat(movie.rating)}
                {'☆'.repeat(5 - movie.rating)}
              </span>
            ) : null}
            {release && <span className="card-release">{release}</span>}
          </div>
        )}
        {movie.note && <p className="card-note">{movie.note}</p>}
      </div>
    </article>
  );
}
