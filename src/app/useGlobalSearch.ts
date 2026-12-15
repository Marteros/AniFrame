import type { AppTab } from './useAppNavigation';

export type SearchDestination = Extract<AppTab, 'completed' | 'plan' | 'watching' | 'on_hold' | 'dropped' | 'discover'>;

/**
 * Keep search results in Discover; an empty query does not change pages.
 */
export function resolveSearchDestination(query: string): SearchDestination | null {
  return query.trim() ? 'discover' : null;
}
