import { CSSProperties, useState } from "react";
import { useMutation } from "react-query";
import { CgSpinner } from "react-icons/cg";
import { FaCheck, FaStar } from "react-icons/fa";
import { interpolateRating } from "@/utils/interpolateRating";
import { normalizer } from "@/utils/dataTools";
import { useGuestSession } from "@/hooks/useGuestSession";
import cx from "classnames";

type RateEpisodeProps = {
  showId: number;
  season: number;
  episode: number;
  onSubmit?: VoidFunction;
};

type RatingResponse = {
  ok: boolean;
  message?: string;
};

const submitRating = async (
  guestSessionId: string,
  showId: number,
  season: number,
  episode: number,
  rating: number,
): Promise<RatingResponse> => {
  const response = await fetch(`/api/show/${showId}/rate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ guestSessionId, season, episode, rating }),
  });
  const result = (await response.json().catch(() => ({}))) as RatingResponse;

  if (!response.ok || !result.ok) {
    throw new Error(result.message || "Could not submit your rating. Please try again.");
  }

  return result;
};

export const RateEpisode = ({ showId, season, episode, onSubmit }: RateEpisodeProps) => {
  const [rating, setRating] = useState(5);
  const {
    guestSessionId,
    isLoading: isSessionLoading,
    error: sessionError,
    retry,
  } = useGuestSession();
  const mutation = useMutation(
    () => submitRating(guestSessionId!, showId, season, episode, rating),
    { onSuccess: onSubmit },
  );
  const isComplete = mutation.isSuccess;
  const ratingColor = interpolateRating(normalizer(0, 10)(rating));

  return (
    <div className="space-y-6 text-left">
      <div className="rounded-2xl border border-white/[0.07] bg-slate-950/45 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="episode-rating" className="text-sm font-medium text-slate-300">
            Your rating
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2">
            <FaStar className="text-sm" style={{ color: ratingColor }} aria-hidden="true" />
            <output
              htmlFor="episode-rating"
              className="min-w-10 text-right text-2xl font-semibold tabular-nums text-white"
              aria-live="polite"
            >
              {rating.toFixed(1)}
            </output>
            <span className="text-xs text-slate-500">/ 10</span>
          </div>
        </div>

        <input
          id="episode-rating"
          className="rating-slider mt-6 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          type="range"
          min="0.5"
          max="10"
          step="0.5"
          value={rating}
          onChange={({ currentTarget }) => {
            setRating(Number(currentTarget.value));
            mutation.reset();
          }}
          disabled={isComplete || mutation.isLoading}
          aria-label="Episode rating from 0.5 to 10"
          aria-valuetext={`${rating.toFixed(1)} out of 10`}
          style={{ "--rating-color": ratingColor } as CSSProperties}
        />
        <div className="mt-2 flex justify-between text-xs tabular-nums text-slate-500">
          <span>0.5</span>
          <span>2</span>
          <span>4</span>
          <span>6</span>
          <span>8</span>
          <span>10</span>
        </div>
      </div>

      {sessionError && !guestSessionId && (
        <div
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-100"
          role="alert"
        >
          <span>{sessionError}</span>
          <button
            type="button"
            className="shrink-0 font-medium text-white underline underline-offset-2 hover:text-rose-200"
            onClick={() => void retry()}
          >
            Retry
          </button>
        </div>
      )}

      {mutation.isError && (
        <p
          className="rounded-xl border border-rose-300/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-100"
          role="alert"
        >
          {mutation.error instanceof Error
            ? mutation.error.message
            : "Could not submit your rating. Please try again."}
        </p>
      )}

      {isComplete && (
        <p
          className="flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.08] px-4 py-3 text-sm text-emerald-100"
          role="status"
        >
          <FaCheck aria-hidden="true" /> Rating submitted to TMDB.
        </p>
      )}

      <button
        type="button"
        className={cx(
          "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-cyan-200/20",
          isComplete
            ? "cursor-default border border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
            : "bg-cyan-200 text-slate-950 hover:bg-cyan-100 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400",
        )}
        onClick={() => mutation.mutate()}
        disabled={
          isSessionLoading || !guestSessionId || !!sessionError || mutation.isLoading || isComplete
        }
      >
        {isSessionLoading || mutation.isLoading ? (
          <>
            <CgSpinner className="animate-spin text-lg" aria-hidden="true" />
            {isSessionLoading ? "Preparing rating…" : "Submitting…"}
          </>
        ) : isComplete ? (
          <>
            <FaCheck aria-hidden="true" /> Submitted
          </>
        ) : (
          "Submit rating"
        )}
      </button>
      <p className="text-center text-xs leading-5 text-slate-500">
        Ratings are submitted anonymously through a temporary TMDB guest session.
      </p>
    </div>
  );
};
