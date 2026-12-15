import { describe, expect, it } from 'vitest';
import { updateWatchedEpisodes } from './episodes';

describe('updateWatchedEpisodes', () => {
  it('marks earlier episodes when requested', () => {
    expect(updateWatchedEpisodes(undefined, 1, 3, true, true)).toEqual({
      watchedEpisodes: { '1': [1, 2, 3] },
      lastSeason: 1,
      lastWatched: 3,
    });
  });

  it('allows marking a later episode on its own', () => {
    expect(updateWatchedEpisodes(undefined, 1, 3, true, false)).toEqual({
      watchedEpisodes: { '1': [3] },
      lastSeason: 1,
      lastWatched: 3,
    });
  });

  it('marks every episode in earlier seasons when requested', () => {
    expect(updateWatchedEpisodes({ '1': [1] }, 2, 3, true, true, { '1': 2, '2': 12, '3': 10 })).toEqual({
      watchedEpisodes: { '1': [1, 2], '2': [1, 2, 3] },
      lastSeason: 2,
      lastWatched: 3,
    });
  });

  it('removes an episode and preserves progress in other seasons', () => {
    expect(updateWatchedEpisodes({ '1': [1, 2], '2': [1] }, 1, 2, false, false)).toEqual({
      watchedEpisodes: { '1': [1], '2': [1] },
      lastSeason: 2,
      lastWatched: 1,
    });
  });
});
