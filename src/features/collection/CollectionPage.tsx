import type { Movie, MovieStatus } from '@/types';
import { MovieGrid } from './MovieGrid';
import { ViewToggle } from './ViewToggle';
import { CollectionToolbar } from './CollectionToolbar';
import type { CollectionView, SortOrder } from './useCollectionFilters';

interface Props {
  status: MovieStatus;
  onStatusChange(status: MovieStatus): void;
  movies: Movie[];
  visibleMovies: Movie[];
  query: string;
  onQueryChange(value: string): void;
  focusRequest?: number;
  onSearchFocus?(): void;
  years: string[];
  yearFilter: string;
  onYearFilterChange(value: string): void;
  sortOrder: SortOrder;
  onSortOrderChange(value: SortOrder): void;
  collectionView: CollectionView;
  onCollectionViewChange(view: CollectionView): void;
  onDiscover(): void;
  onOpenSettings(): void;
  onEdit(movie: Movie): void;
  onDelete(id: string): void;
  onOpen(movie: Movie): void;
}

export function CollectionPage({
  status,
  onStatusChange,
  movies,
  visibleMovies,
  query,
  onQueryChange,
  focusRequest,
  onSearchFocus,
  years,
  yearFilter,
  onYearFilterChange,
  sortOrder,
  onSortOrderChange,
  collectionView,
  onCollectionViewChange,
  onDiscover,
  onOpenSettings,
  onEdit,
  onDelete,
  onOpen,
}: Props) {
  const collectionCount = movies.filter((movie) => movie.status === status).length;
  const label = status === 'plan' ? 'Plan to watch' : status === 'watching' ? 'Watching' : status === 'completed' ? 'Completed' : status === 'on_hold' ? 'On hold' : 'Dropped';

  const emptyMessage =
    query && !visibleMovies.length
      ? 'No search results'
      : !collectionCount && yearFilter !== 'all'
        ? 'No series match your filters'
        : !collectionCount
          ? `No series in ${label.toLowerCase()} yet`
          : undefined;

  return (
    <main className="app">
      <section className="collection" aria-label={label}>
        <div className="mobile-collection-heading">
          <div className="mobile-collection-title">
            <h1>{label}</h1>
            <span aria-label={`${collectionCount} ${collectionCount === 1 ? 'series' : 'series'}`}>
              {collectionCount}
            </span>
          </div>
          <ViewToggle view={collectionView} onChange={onCollectionViewChange} className="mobile-view-toggle" />
        </div>
        <label className="collection-status-filter">Status
          <select value={status} onChange={(event) => onStatusChange(event.target.value as MovieStatus)}>
            <option value="plan">Plan to watch</option><option value="watching">Watching</option><option value="on_hold">On hold</option><option value="completed">Completed</option><option value="dropped">Dropped</option>
          </select>
        </label>
        <CollectionToolbar
          query={query}
          onQueryChange={onQueryChange}
          focusRequest={focusRequest}
          onSearchFocus={onSearchFocus}
          years={years}
          yearFilter={yearFilter}
          onYearFilterChange={onYearFilterChange}
          sortOrder={sortOrder}
          onSortOrderChange={onSortOrderChange}
          collectionView={collectionView}
          onCollectionViewChange={onCollectionViewChange}
        />
        <MovieGrid
          view={collectionView}
          movies={visibleMovies}
          collectionHasMovies={movies.length > 0}
          emptyMessage={emptyMessage}
          onDiscover={onDiscover}
          onOpenSettings={onOpenSettings}
          onEdit={onEdit}
          onDelete={onDelete}
          onOpen={onOpen}
        />
      </section>
    </main>
  );
}
