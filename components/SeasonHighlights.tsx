import { getBestEpisode, getWorstEpisode } from "@/utils/dataTools";
import { SeasonEpisodeData } from "@/types/searchResult";
import { calculateMean } from "@/utils/createLOBF";
import { FaBalanceScale, FaThumbsDown, FaThumbsUp } from "react-icons/fa";

type SeasonHighlightsProps = {
  seasonEpisodes: SeasonEpisodeData;
};

export const SeasonHighlights = ({ seasonEpisodes }: SeasonHighlightsProps) => {
  const bestEpisode = getBestEpisode(seasonEpisodes);
  const worstEpisode = getWorstEpisode(seasonEpisodes);
  const averageRating = calculateMean(seasonEpisodes.map(({ rating }) => rating)).toFixed(2);

  return (
    <div className="grid grid-cols-1 gap-3 border-t border-white/[0.07] bg-slate-950/30 p-4 md:grid-cols-3 sm:p-5">
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Best <FaThumbsUp className="ml-2 text-cyan-300" />
        </h2>
        <p className="mt-2 text-sm italic text-white">{bestEpisode.name}</p>
        <p className="mt-1 text-sm text-slate-400">
          Episode {bestEpisode.episode} ·{" "}
          <span className="font-semibold text-cyan-200">{bestEpisode.rating}</span>
        </p>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Average rating <FaBalanceScale className="ml-2 text-amber-300" />
        </h2>
        <p className="mt-2 text-2xl font-semibold tabular-nums text-white">{averageRating}</p>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Worst <FaThumbsDown className="ml-2 text-rose-300" />
        </h2>
        <p className="mt-2 text-sm italic text-white">{worstEpisode.name}</p>
        <p className="mt-1 text-sm text-slate-400">
          Episode {worstEpisode.episode} ·{" "}
          <span className="font-semibold text-rose-200">{worstEpisode.rating}</span>
        </p>
      </div>
    </div>
  );
};
