import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import { getBest, getWorst } from "@/utils/dataTools";
import { EpisodeData } from "@/types/searchResult";

type AllEpisodeDataProps = {
  data: EpisodeData[][];
};

export const AllEpisodeSummary = ({ data }: AllEpisodeDataProps) => {
  const bestEpisode = getBest<EpisodeData>("overallEpisode")(data.flatMap((data) => data));
  const worstEpisode = getWorst<EpisodeData>("overallEpisode")(data.flatMap((data) => data));
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-white/[0.07] bg-slate-950/30 p-4 sm:grid-cols-2 sm:p-5">
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Best ever episode <FaThumbsUp className="ml-2 text-cyan-300" />
        </h2>
        <p className="mt-2 font-medium text-white">{bestEpisode.name}</p>
        <p className="mt-1 text-sm text-slate-400">
          Season {bestEpisode.season} · Episode {bestEpisode.episode}
        </p>
        <p className="mt-2 text-sm font-semibold tabular-nums text-cyan-200">
          {bestEpisode.rating} / 10
        </p>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
        <h2 className="inline-flex items-center text-base font-semibold text-slate-200 sm:text-lg">
          Worst ever episode <FaThumbsDown className="ml-2 text-rose-300" />
        </h2>
        <p className="mt-2 font-medium text-white">{worstEpisode.name}</p>
        <p className="mt-1 text-sm text-slate-400">
          Season {worstEpisode.season} · Episode {worstEpisode.episode}
        </p>
        <p className="mt-2 text-sm font-semibold tabular-nums text-rose-200">
          {worstEpisode.rating} / 10
        </p>
      </div>
    </div>
  );
};
