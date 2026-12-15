export interface AnimeGenreOption {
  id: number;
  name: string;
}

// TMDB's TV genre IDs are broad; animation and Japanese audio are applied separately.
export const ANIME_GENRES: AnimeGenreOption[] = [
  { id: 10759, name: 'Action & Adventure' },
  { id: 35, name: 'Comedy' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 9648, name: 'Mystery' },
  { id: 10765, name: 'Sci-Fi & Fantasy' },
  { id: 10768, name: 'War & Politics' },
];
