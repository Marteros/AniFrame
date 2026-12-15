export function updateWatchedEpisodes(
  current: Record<string, number[]> | undefined,
  season: number,
  episode: number,
  watched: boolean,
  includePrevious: boolean,
) {
  const episodes = { ...(current || {}) };
  const seasonEpisodes = new Set(episodes[String(season)] || []);
  if (watched) {
    if (includePrevious) for (let number = 1; number < episode; number += 1) seasonEpisodes.add(number);
    seasonEpisodes.add(episode);
  } else {
    seasonEpisodes.delete(episode);
  }
  if (seasonEpisodes.size) episodes[String(season)] = [...seasonEpisodes].sort((a, b) => a - b);
  else delete episodes[String(season)];
  const lastSeason = Object.keys(episodes)
    .map(Number)
    .sort((a, b) => a - b)
    .at(-1);
  const lastWatched = lastSeason ? episodes[String(lastSeason)]?.at(-1) : undefined;
  return { watchedEpisodes: Object.keys(episodes).length ? episodes : undefined, lastSeason, lastWatched };
}
