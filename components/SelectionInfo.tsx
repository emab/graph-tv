import { CopyLinkButton } from "@/components/CopyLinkButton";
import { FaTv } from "react-icons/fa";
import { interpolateStandardDeviation } from "@/utils/interpolateRating";

type SelectionInfoProps = {
  selectedName: string;
  overview?: string;
  posterPath?: string | null;
  firstAirDate?: string | null;
  lastAirDate?: string | null;
  episodeCount: number;
  seasonCount: number;
  overallRating: number;
  ratingDeviation: number;
  showId: number;
};

const formatAirDate = (value?: string | null) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export const SelectionInfo = ({
  episodeCount,
  seasonCount,
  overallRating,
  ratingDeviation,
  showId,
  selectedName,
  overview,
  posterPath,
  firstAirDate,
  lastAirDate,
}: SelectionInfoProps) => (
  <div className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-14">
    <div className="flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-slate-900/55 p-5 shadow-xl shadow-black/10 sm:p-7">
      <div className="flex min-w-0 items-start gap-4 sm:gap-5">
        {posterPath ? (
          <div
            role="img"
            aria-label={`${selectedName} poster`}
            className="h-28 w-[4.5rem] shrink-0 rounded-xl border border-white/10 bg-slate-950/60 bg-cover bg-center shadow-lg sm:h-32 sm:w-[5.25rem]"
            style={{
              backgroundImage: `url(https://image.tmdb.org/t/p/w185${posterPath})`,
            }}
          />
        ) : (
          <div className="grid h-28 w-[4.5rem] shrink-0 place-items-center rounded-xl border border-white/[0.06] bg-slate-950/60 text-2xl text-slate-600 sm:h-32 sm:w-[5.25rem]">
            <FaTv aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/75">
              Show overview
            </p>
            <CopyLinkButton showId={showId} label="Copy page link" />
          </div>
          <h1 className="mt-2 break-words text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {selectedName}
          </h1>
          <p className="show-synopsis mt-2 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
            {overview || "No synopsis available for this show."}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-4 sm:grid-cols-4 sm:gap-5">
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
        <div
          className="border-l border-white/10 pl-3 sm:pl-5"
          title="Lower standard deviation means episode ratings are more consistent"
        >
          <p
            className="text-2xl font-semibold tabular-nums sm:text-3xl"
            style={{ color: interpolateStandardDeviation(ratingDeviation) }}
          >
            {ratingDeviation.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">Std. dev.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-4 sm:gap-5">
        {[
          { label: "Original air date", value: firstAirDate },
          { label: "Last air date", value: lastAirDate },
        ].map(({ label, value }) => {
          const formatted = formatAirDate(value);
          return (
            <div key={label} className="border-l border-white/10 pl-3 sm:pl-5">
              <p className="text-xs text-slate-400 sm:text-sm">{label}</p>
              <p className="mt-1 text-sm font-semibold text-slate-200 sm:text-base">
                {formatted && value ? <time dateTime={value}>{formatted}</time> : "Not available"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
