import { getBestSeason, getWorstSeason } from "@/utils/dataTools";
import { SeasonAverageData } from "@/types/searchResult";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";

type ShowHighlightsProps = {
  seasonData: SeasonAverageData[];
};

export const ShowHighlights = ({ seasonData }: ShowHighlightsProps) => {
  const bestSeason = getBestSeason(seasonData);
  const worstSeason = getWorstSeason(seasonData);

  return (
    <div className="grid grid-cols-1 gap-3 border-t border-white/[0.07] bg-slate-950/30 p-4 sm:grid-cols-2 sm:p-5">
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Best <FaThumbsUp className="ml-2 text-cyan-300" />
        </h2>
        <p className="mt-2 text-sm text-slate-400">Season {bestSeason.season}</p>
        <p className="mt-1 text-xl font-semibold tabular-nums text-cyan-200">{bestSeason.rating}</p>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Worst <FaThumbsDown className="ml-2 text-rose-300" />
        </h2>
        <p className="mt-2 text-sm text-slate-400">Season {worstSeason.season}</p>
        <p className="mt-1 text-xl font-semibold tabular-nums text-rose-200">
          {worstSeason.rating}
        </p>
      </div>
    </div>
  );
};
