import { useEffect, useState } from "react";
import * as d3 from "d3";
import { Search } from "@/components/Search";
import { useQuery } from "react-query";
import GraphDisplay, { Data } from "@/components/GraphDisplay";
import { FloatingLinks } from "@/components/FloatingLinks";
import { Welcome } from "@/components/Welcome";
import { Loading } from "@/components/Loading";
import { NoData } from "@/NoData";
import { SelectionInfo } from "@/components/SelectionInfo";
import { useRouter } from "next/router";
import { useSearchParams } from "@/hooks/useSearchParams";
import { calculateStandardDeviation } from "@/utils/dataTools";
import { SearchResult } from "@/types/searchResult";
import { useRecentShows } from "@/hooks/useRecentShows";
import Link from "next/link";
import { usePrivacy } from "@/components/Privacy";

const getSeasonData = async (id: number | undefined) => {
  if (typeof id !== "number") return Promise.resolve(null);
  const response = await fetch(`/api/show/${id}`);
  return await response.json();
};

export default function Home() {
  const { query, asPath, isReady } = useRouter();
  const [selectedShowId, setSelectedShowId] = useState<number>();
  const { setParam } = useSearchParams();
  const { recordSearch, rememberRecent, ready: privacyReady } = usePrivacy();
  const { recentShows, addRecentShow, clearRecentShows } = useRecentShows(
    rememberRecent,
    privacyReady,
  );

  const selectShow = (show: SearchResult) => {
    addRecentShow(show);
    setSelectedShowId(show.id);
    setParam("showId", show.id);
  };

  useEffect(() => {
    if (!isReady) return;
    const showId = typeof query.showId === "string" ? Number(query.showId) : NaN;
    setSelectedShowId(Number.isInteger(showId) && showId > 0 ? showId : undefined);
  }, [query.showId, isReady]);

  useEffect(() => {
    d3.select("body").append("div").attr("class", "tooltip");

    return () => {
      Array.from(document.getElementsByClassName("tooltip")).forEach((el) => el.remove());
    };
  }, []);

  const { data, isLoading } = useQuery<Data>(
    ["getSeasonData", selectedShowId],
    () => getSeasonData(selectedShowId),
    {
      enabled: !!selectedShowId,
    },
  );

  useEffect(() => {
    const season = asPath.split("#")[1];

    if (season && !!data) {
      document.getElementById(season)?.scrollIntoView();
    }
  }, [asPath, data]);

  const episodeCount = data?.seasonEpisodeRatings.reduce((acc, next) => acc + next.length, 0) ?? 0;
  const episodeRatings =
    data?.seasonEpisodeRatings.flatMap((season) => season.map((episode) => episode.rating)) ?? [];
  const ratingDeviation = calculateStandardDeviation(episodeRatings);

  return (
    <>
      <div className="min-h-screen overflow-hidden">
        <FloatingLinks />
        <div className="relative border-b border-white/[0.06] px-5 pt-8 pb-7 sm:pt-12 sm:pb-10">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
            <Link href="/" className="flex items-center gap-3 text-left">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-cyan-200/20 bg-cyan-300/10 text-sm font-bold tracking-tight text-cyan-200 shadow-lg shadow-cyan-950/20">
                TV
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Graph TV
              </h1>
            </Link>

            <div className="mt-7 w-full">
              <Search
                onSelectShow={(show) => {
                  recordSearch(show.id);
                  selectShow(show);
                }}
              />
            </div>
          </div>
        </div>
        {data && selectedShowId ? (
          data.seasonEpisodeRatings.length ? (
            <>
              <SelectionInfo
                selectedName={data.name}
                overview={data.overview}
                posterPath={data.posterPath}
                firstAirDate={data.firstAirDate}
                lastAirDate={data.lastAirDate}
                episodeCount={episodeCount}
                seasonCount={data.seasonAverageRatings.length}
                overallRating={data.averageRating}
                ratingDeviation={ratingDeviation}
                showId={selectedShowId}
              />
              <GraphDisplay data={data} showId={selectedShowId} />
            </>
          ) : (
            <NoData />
          )
        ) : isLoading ? (
          <Loading />
        ) : (
          <Welcome
            recentShows={recentShows}
            onSelectShow={selectShow}
            onClearRecentShows={clearRecentShows}
          />
        )}
      </div>
    </>
  );
}
