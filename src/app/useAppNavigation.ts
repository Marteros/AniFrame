import { useCallback, useState } from 'react';
import type { MovieStatus } from '@/types';

export type AppTab = MovieStatus | 'discover' | 'insights';

export function useAppNavigation() {
  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [discoverMounted, setDiscoverMounted] = useState(true);

  const switchTab = useCallback((tab: AppTab) => {
    if (tab === 'discover') setDiscoverMounted(true);
    setActiveTab(tab);
    window.scrollTo(0, 0);
  }, []);

  return { activeTab, discoverMounted, switchTab };
}
