import type { ReactNode } from 'react';
import type { AppTab } from './useAppNavigation';

const TABS: Array<{ id: AppTab; label: string; icon: ReactNode }> = [
  {
    id: 'discover',
    label: 'Discover',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.8 8.2-2.5 5.1-5.1 2.5 2.5-5.1 5.1-2.5Z" />
      </>
    ),
  },
  {
    id: 'watching',
    label: 'Watching',
    icon: (
      <>
        <path d="M4 5h16M4 12h16M4 19h16" />
        <circle cx="7" cy="5" r="1" />
        <circle cx="7" cy="12" r="1" />
        <circle cx="7" cy="19" r="1" />
      </>
    ),
  },
  {
    id: 'plan',
    label: 'Plan',
    icon: <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16Z" />,
  },
  {
    id: 'completed',
    label: 'Completed',
    icon: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
  },
  {
    id: 'insights',
    label: 'Insights',
    icon: (
      <>
        <path d="M4 19h16" />
        <rect x="6" y="11" width="3" height="6" rx="1" />
        <rect x="11" y="8" width="3" height="9" rx="1" />
        <rect x="16" y="5" width="3" height="12" rx="1" />
      </>
    ),
  },
];

interface Props {
  activeTab: AppTab;
  onSwitchTab(tab: AppTab): void;
  className: string;
}

export function AppNavigation({ activeTab, onSwitchTab, className }: Props) {
  return (
    <nav className={className} aria-label="Main navigation">
      {TABS.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={activeTab === id ? 'active' : ''}
          aria-label={label === 'Plan' ? 'Plan to watch' : label}
          aria-current={activeTab === id ? 'page' : undefined}
          onClick={() => onSwitchTab(id)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {icon}
          </svg>
          <span className="tab-label">{label}</span>
        </button>
      ))}
    </nav>
  );
}
