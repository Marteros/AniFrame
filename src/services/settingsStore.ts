const LEGACY_KEYS = [
  'aniframe-trakt-settings-v1',
  'aniframe-trakt-pkce-verifier',
  'aniframe-trakt-pkce-state',
  'aniframe-tmdb-token-v1',
];

/** Remove credentials left by integrations from older AniFrame versions. */
export function migrateSettings(): void {
  try {
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    /* Ignore unavailable browser storage. */
  }
}
