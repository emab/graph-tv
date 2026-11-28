import { SearchResult } from "@/types/searchResult";
import { ReactNode } from "react";
import { FaStar, FaTv } from "react-icons/fa";

type ShowShelfProps = {
  title: string;
  description: string;
  shows?: SearchResult[];
  isLoading?: boolean;
  isError?: boolean;
  onSelectShow: (show: SearchResult) => void;
  action?: ReactNode;
};

export const ShowShelf = ({
  title,
  description,
  shows,
  isLoading,
  isError,
  onSelectShow,
  action,
}: ShowShelfProps) => (
  <section aria-label={title}>
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>
      {action}
    </div>
    {isLoading ? (
      <p className="text-sm text-slate-400" role="status">
        Loading shows…
      </p>
    ) : isError ? (
      <p className="text-sm text-slate-400" role="status">
        Shows are unavailable right now. Please try again later.
      </p>
    ) : !shows?.length ? (
      <p className="text-sm text-slate-400">No shows available right now.</p>
    ) : (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {shows.slice(0, 6).map((show) => (
          <button
            key={show.id}
            type="button"
            onClick={() => onSelectShow(show)}
            className="group min-w-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
          >
            <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-slate-900 transition group-hover:border-cyan-200/50">
              {show.poster_path ? (
                <div
                  className="h-full w-full bg-cover bg-center transition duration-300 group-hover:scale-105"
                  style={{
                    backgroundImage: `url(https://image.tmdb.org/t/p/w342${show.poster_path})`,
                  }}
                />
              ) : (
                <div className="grid h-full place-items-center text-3xl text-slate-600">
                  <FaTv aria-hidden="true" />
                </div>
              )}
              {show.vote_average > 0 && (
                <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-lg bg-slate-950/90 px-2 py-1 text-xs font-semibold text-white">
                  <FaStar aria-hidden="true" className="text-amber-300" />
                  {show.vote_average.toFixed(1)}
                  <span className="sr-only"> out of 10 on TMDB</span>
                </span>
              )}
            </div>
            <span className="mt-3 block truncate text-sm font-medium text-slate-200 group-hover:text-cyan-200">
              {show.name}
            </span>
          </button>
        ))}
      </div>
    )}
  </section>
);
