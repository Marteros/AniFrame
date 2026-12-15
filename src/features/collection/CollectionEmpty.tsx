interface Props {
  onDiscover?(): void;
  onOpenSettings?(): void;
}

export function CollectionEmpty({ onDiscover, onOpenSettings }: Props) {
  const compassIcon = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m15.8 8.2-2.5 5.1-5.1 2.5 2.5-5.1 5.1-2.5Z" />
    </svg>
  );
  const bookmarkIcon = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16Z" />
    </svg>
  );
  const searchIcon = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
  return (
    <div className="empty-state onboarding-empty">
      <h3>No series added yet</h3>
      <p className="onboarding-intro">Here’s how you can fill your collection:</p>
      <ul className="onboarding-options">
        <li>
          <span className="onboarding-icon">{compassIcon}</span>
          <div className="onboarding-copy">
            <strong>Via Discover</strong>
            <p>
              Search or browse series and add them directly from a poster:{' '}
              <span className="inline-icon">{bookmarkIcon}</span> to plan it, then use the status menu to track progress.
            </p>
          </div>
        </li>
        <li>
          <span className="onboarding-icon">{searchIcon}</span>
          <div className="onboarding-copy">
            <strong>Search for an anime series</strong>
            <p>
              Search for an anime series and choose a status. Track your current season and episode while watching.
            </p>
          </div>
        </li>
      </ul>
      <div className="onboarding-actions">
        {onDiscover && (
          <button className="onboarding-secondary" type="button" onClick={onDiscover}>
            Go to Discover
          </button>
        )}
        {onOpenSettings && (
          <button className="onboarding-secondary" type="button" onClick={onOpenSettings}>
            Settings
          </button>
        )}
      </div>
    </div>
  );
}
