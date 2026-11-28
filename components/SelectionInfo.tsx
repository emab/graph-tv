type SelectionInfoProps = {
  selectedName: string;
  episodeCount: number;
  seasonCount: number;
  overallRating: number;
};

export const SelectionInfo = ({
  episodeCount,
  seasonCount,
  overallRating,
  selectedName,
}: SelectionInfoProps) => (
  <div className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-14">
    <div className="flex flex-col gap-7 rounded-2xl border border-white/[0.08] bg-slate-900/55 p-6 shadow-xl shadow-black/10 sm:flex-row sm:items-end sm:justify-between sm:p-8">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/75">
          Show overview
        </p>
        <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {selectedName}
        </h1>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:min-w-[390px] sm:gap-5">
        <div className="border-l border-white/10 pl-3 sm:pl-5">
          <p className="text-2xl font-semibold tabular-nums text-white sm:text-3xl">
            {episodeCount}
          </p>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">Episodes</p>
        </div>
        <div className="border-l border-white/10 pl-3 sm:pl-5">
          <p className="text-2xl font-semibold tabular-nums text-white sm:text-3xl">
            {seasonCount}
          </p>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">Seasons</p>
        </div>
        <div className="border-l border-white/10 pl-3 sm:pl-5">
          <p className="text-2xl font-semibold tabular-nums text-cyan-200 sm:text-3xl">
            {overallRating.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">Avg rating</p>
        </div>
      </div>
    </div>
  </div>
);
