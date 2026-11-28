import { useMemo, useState } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import { SeasonEpisodeData } from "@/types/searchResult";

type EpisodeSearchProps = {
  seasons: SeasonEpisodeData[];
  onEpisodeSelect: (selection: EpisodeSearchSelection) => void;
};

export type EpisodeSearchSelection = {
  seasonIndex: number;
  season: number;
  episode: number;
};

export const EpisodeSearch = ({ seasons, onEpisodeSelect }: EpisodeSearchProps) => {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const episodes = useMemo(
    () =>
      seasons.flatMap((seasonEpisodes, seasonIndex) =>
        seasonEpisodes.map((episode) => ({
          ...episode,
          seasonIndex: seasonIndex + 1,
        })),
      ),
    [seasons],
  );
  const matches = useMemo(() => {
    if (!normalizedQuery) return [];

    return episodes
      .filter(
        ({ name, overview }) =>
          name.toLocaleLowerCase().includes(normalizedQuery) ||
          overview?.toLocaleLowerCase().includes(normalizedQuery),
      )
      .sort(
        (first, second) =>
          Number(second.name.toLocaleLowerCase().includes(normalizedQuery)) -
          Number(first.name.toLocaleLowerCase().includes(normalizedQuery)),
      );
  }, [episodes, normalizedQuery]);
  const visibleMatches = matches.slice(0, 8);

  return (
    <section className="relative z-20 mx-auto mb-6 max-w-3xl">
      <label className="sr-only" htmlFor="episode-search">
        Search episodes by title or synopsis keyword
      </label>
      <div className="relative">
        <FaSearch
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500"
          aria-hidden="true"
        />
        <input
          id="episode-search"
          className="h-12 w-full rounded-xl border border-white/10 bg-slate-900/55 pl-11 pr-12 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-200/40 focus:ring-4 focus:ring-cyan-200/[0.06]"
          type="search"
          value={query}
          aria-controls="episode-search-results"
          aria-expanded={!!normalizedQuery}
          onChange={({ currentTarget }) => setQuery(currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("");
          }}
          placeholder="Search episodes by title or synopsis keyword…"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
            onClick={() => setQuery("")}
            aria-label="Clear episode search"
          >
            <FaTimes aria-hidden="true" />
          </button>
        )}
      </div>

      {normalizedQuery && (
        <div
          id="episode-search-results"
          className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40"
        >
          <p
            className="border-b border-white/[0.07] px-4 py-2 text-xs text-slate-400"
            role="status"
          >
            {matches.length
              ? `${matches.length} episode${matches.length === 1 ? "" : "s"} found${matches.length > visibleMatches.length ? ` · showing ${visibleMatches.length}` : ""}`
              : "No matching episodes"}
          </p>
          {visibleMatches.length > 0 && (
            <ul className="max-h-80 overflow-y-auto p-1.5">
              {visibleMatches.map((episode) => (
                <li key={`${episode.season}-${episode.episode}`}>
                  <a
                    href={`#season-${episode.seasonIndex}`}
                    onClick={() => {
                      onEpisodeSelect({
                        seasonIndex: episode.seasonIndex,
                        season: episode.season,
                        episode: episode.episode,
                      });
                      setQuery("");
                    }}
                    className="block rounded-lg px-3 py-2.5 transition hover:bg-white/[0.06] focus:bg-white/[0.06] focus:outline-none"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium text-slate-100">
                        {episode.name}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-cyan-200">
                        {episode.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Season {episode.season} · Episode {episode.episode}
                    </p>
                    {episode.overview && (
                      <p className="episode-search-snippet mt-1 text-xs leading-5 text-slate-400">
                        {episode.overview}
                      </p>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};
