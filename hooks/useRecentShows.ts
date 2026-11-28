import { SearchResult } from "@/types/searchResult";
import { useEffect, useState } from "react";

const STORAGE_KEY = "graph-tv-recent-shows";

export const useRecentShows = (enabled: boolean, preferencesReady: boolean) => {
  const [recentShows, setRecentShows] = useState<SearchResult[]>([]);

  useEffect(() => {
    if (!preferencesReady) return;
    try {
      if (!enabled) {
        localStorage.removeItem(STORAGE_KEY);
        setRecentShows([]);
        return;
      }
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      setRecentShows(Array.isArray(saved) ? saved.slice(0, 6) : []);
    } catch {
      // Storage may be unavailable.
    }
  }, [enabled, preferencesReady]);

  const addRecentShow = (show: SearchResult) => {
    if (!enabled) return;
    const next = [show, ...recentShows.filter((item) => item.id !== show.id)].slice(0, 6);
    setRecentShows(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Storage may be unavailable. */
    }
  };

  const clearRecentShows = () => {
    setRecentShows([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Storage may be unavailable. */
    }
  };

  return { recentShows, addRecentShow, clearRecentShows };
};
