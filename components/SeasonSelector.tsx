import { useMemo, useState } from "react";
import { Modal } from "@/components/Modal";
import { SeasonAverageData } from "@/types/searchResult";
import { createRatingColorScale } from "@/utils/interpolateRating";
import { FaChevronDown, FaStar } from "react-icons/fa";

type SeasonSelectorProps = {
  seasons: SeasonAverageData[];
};

export const SeasonSelector = ({ seasons }: SeasonSelectorProps) => {
  const [showModal, setShowModal] = useState(false);
  const ratingColor = useMemo(
    () => createRatingColorScale(seasons.map(({ rating }) => rating)),
    [seasons],
  );

  const seasonLinks = (mobile: boolean) =>
    seasons.map(({ rating }, index) => {
      // The API currently returns averages as strings, including "NaN" for empty seasons.
      const value = Number(rating);
      const hasRating = Number.isFinite(value);
      const color = hasRating ? ratingColor(value) : "#94a3b8";
      const label = hasRating ? value.toFixed(2) : "N/A";

      return (
        <a
          key={index}
          href={`#season-${index + 1}`}
          onClick={mobile ? () => setShowModal(false) : undefined}
          aria-label={`Jump to season ${index + 1}, average rating ${hasRating ? `${label} out of 10` : "unavailable"}`}
          className={`relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${mobile ? "min-h-[60px]" : "min-h-11"}`}
          style={{ borderColor: color }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 opacity-10"
            style={{ backgroundColor: color }}
          />
          <span className="relative text-sm font-medium text-slate-100">
            {mobile ? `Season ${index + 1}` : index + 1}
          </span>
          <span
            className="relative inline-flex items-center gap-1 text-sm font-semibold tabular-nums"
            style={{ color }}
          >
            <FaStar aria-hidden="true" className="text-[10px]" /> {label}
          </span>
        </a>
      );
    });

  return (
    <div className="mb-4 text-center">
      <div className="hidden md:block">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Jump to season
        </h2>
        <div className="flex flex-wrap justify-center gap-2">{seasonLinks(false)}</div>
      </div>
      <div className="md:hidden">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 shadow-lg transition hover:border-cyan-200/30 hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
          onClick={() => setShowModal(true)}
          aria-haspopup="dialog"
        >
          Jump to season <FaChevronDown aria-hidden="true" className="text-xs text-slate-400" />
        </button>
        {showModal && (
          <Modal label="Jump to season" handleClose={() => setShowModal(false)}>
            <div className="min-h-0 px-4 pb-5 sm:px-6 sm:pb-6">
              <h2 className="text-xl font-semibold text-white">Jump to season</h2>
              <p className="mt-1 text-sm text-slate-400">Select a season to see its episodes.</p>
              <div className="mt-4 grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto overscroll-contain pb-1">
                {seasonLinks(true)}
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
};
