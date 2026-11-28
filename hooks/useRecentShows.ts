import { SearchResult } from '@/types/searchResult';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'graph-tv-recent-shows';

export const useRecentShows = () => {
  const [recentShows, setRecentShows] = useState<SearchResult[]>([]);

  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage may be unavailable.
    }
  }, []);

  const addRecentShow = (show: SearchResult) => {
    setRecentShows((previous) =>
      [show, ...previous.filter((item) => item.id !== show.id)].slice(0, 6)
    );
  };

  const clearRecentShows = () => {
    setRecentShows([]);
  };

  return { recentShows, addRecentShow, clearRecentShows };
};