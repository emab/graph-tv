import { SearchCredits } from "@/components/SearchCredits";
import { ShowShelf } from "@/components/ShowShelf";
import { SearchResult } from "@/types/searchResult";
import { useQuery } from "react-query";

type WelcomeProps = {
  recentShows: SearchResult[];
  onSelectShow: (show: SearchResult) => void;
  onClearRecentShows: () => void;
};

const getShows = async (list: "trending" | "top-rated"): Promise<SearchResult[]> => {
  const response = await fetch(`/api/discover?list=${list}`);
  if (!response.ok) throw new Error("Unable to load shows");
  return response.json();
};

export const Welcome = ({ recentShows, onSelectShow, onClearRecentShows }: WelcomeProps) => {
  const popular = useQuery<SearchResult[]>(
    "popular",
    async () => {
      const response = await fetch("/api/popular");
      if (!response.ok) throw new Error("Unable to load popular shows");
      return response.json();
    },
    { staleTime: 1000 * 60 * 15, retry: 1 },
  );
  const trending = useQuery(["discover", "trending"], () => getShows("trending"), {
    staleTime: 1000 * 60 * 15,
    retry: 1,
  });
  const topRated = useQuery(["discover", "top-rated"], () => getShows("top-rated"), {
    staleTime: 1000 * 60 * 15,
    retry: 1,
  });

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-slate-900/45 px-6 py-10 text-center shadow-2xl shadow-black/10 backdrop-blur sm:px-12 sm:py-14">
        <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-cyan-300/[0.08] blur-3xl" />
        <h2 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          TV show ratings by episode and season
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
          Search a show to compare episode ratings across its seasons.
        </p>
        <div className="relative mt-7 border-t border-white/[0.07] pt-5">
          <SearchCredits />
        </div>
      </div>

      <div className="mt-12 space-y-12">
        <ShowShelf
          title="Popular on Graph TV"
          description="Opt-in Graph TV popularity, with randomized popular TMDB shows."
          shows={popular.data}
          isLoading={popular.isLoading}
          isError={popular.isError}
          onSelectShow={onSelectShow}
        />
        {recentShows.length > 0 && (
          <ShowShelf
            title="Recently opened"
            description="Saved in this browser only. Manage this in Privacy settings."
            shows={recentShows}
            onSelectShow={onSelectShow}
            action={
              <button
                type="button"
                onClick={onClearRecentShows}
                className="shrink-0 text-sm text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white"
              >
                Clear history
              </button>
            }
          />
        )}
        <ShowShelf
          title="Trending this week"
          description="Popular on TMDB this week."
          shows={trending.data}
          isLoading={trending.isLoading}
          isError={trending.isError}
          onSelectShow={onSelectShow}
        />
        <ShowShelf
          title="Highest rated shows"
          description="Top-rated TV shows according to TMDB."
          shows={topRated.data}
          isLoading={topRated.isLoading}
          isError={topRated.isError}
          onSelectShow={onSelectShow}
        />
      </div>
    </div>
  );
};
