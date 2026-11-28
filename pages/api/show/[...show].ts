// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { BASE_URL } from "@/api";
import * as process from "process";
import { bufferCount, firstValueFrom, from, mergeMap } from "rxjs";

type EpisodeData = {
  name: string;
  overview?: string;
  episode_number: number;
  vote_average: number;
};

type SeasonData = {
  season_number: number;
  episodes: EpisodeData[];
}[];

const getSeason = async (url: string) => {
  const res = await fetch(url);

  return await res.json();
};

const getSeasonAverage = (episodes: EpisodeData[]) =>
  (episodes.reduce((acc, next) => acc + next.vote_average, 0) / episodes.length).toFixed(2);

const handleGetShow = async (req: NextApiRequest, res: NextApiResponse, showId: string) => {
  const results = await fetch(BASE_URL + `/tv/${showId}?api_key=${process.env.API_KEY}`);
  const json = await results.json();

  const seasons = json.seasons as { season_number: number }[];

  const source = from(seasons).pipe(
    mergeMap((season) =>
      getSeason(
        `${BASE_URL}/tv/${showId}/season/${season.season_number}?api_key=${process.env.API_KEY}`,
      ),
    ),
    bufferCount(json.seasons.length),
  );

  const result = (await firstValueFrom(source)) as SeasonData;

  const sortedResult = result.sort((s1, s2) => s1.season_number - s2.season_number).slice(1);

  const seasonAverageRatings = sortedResult.map((season) => ({
    season: season.season_number,
    rating: getSeasonAverage(season.episodes),
  }));

  const getOverallEpisode = (
    allSeasons: SeasonData,
    seasonIndex: number,
    currentEpisodeNumber: number,
  ) => {
    if (seasonIndex === 0) {
      return currentEpisodeNumber;
    }
    let episodeNumber = currentEpisodeNumber;
    for (let i = seasonIndex - 1; i >= 0; i--) {
      const prevSeason = allSeasons[i];
      episodeNumber += prevSeason.episodes.length;
    }
    return episodeNumber;
  };

  const seasonEpisodeRatings = sortedResult.map((season, seasonIndex) =>
    season.episodes.map((episode) => ({
      overallEpisode: getOverallEpisode(sortedResult, seasonIndex, episode.episode_number),
      episode: episode.episode_number,
      rating: episode.vote_average,
      name: episode.name,
      overview: episode.overview ?? "",
      season: season.season_number,
    })),
  );

  res.json({
    name: json.name,
    overview: json.overview ?? "",
    posterPath: json.poster_path ?? null,
    firstAirDate: json.first_air_date || null,
    lastAirDate: json.last_air_date || null,
    averageRating: json.vote_average,
    seasonAverageRatings,
    seasonEpisodeRatings,
  });
};

const rateShow = async (
  guestSessionId: string,
  showId: string,
  season: string,
  episode: string,
  rating: string,
) =>
  fetch(
    BASE_URL +
      `/tv/${showId}/season/${season}/episode/${episode}/rating?api_key=${process.env.API_KEY}&guest_session_id=${guestSessionId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json;charset=utf-8",
      },
      body: JSON.stringify({ value: Number(rating) }),
    },
  );

type UpstreamRatingResponse = {
  success?: boolean;
  status_message?: string;
};

const handleRateShow = async (req: NextApiRequest, res: NextApiResponse, showId: string) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const { guestSessionId, season, episode, rating } = req.body ?? {};
  const parsedSeason = Number(season);
  const parsedEpisode = Number(episode);
  const parsedRating = Number(rating);

  if (
    typeof guestSessionId !== "string" ||
    !guestSessionId.trim() ||
    !Number.isInteger(parsedSeason) ||
    parsedSeason < 1 ||
    !Number.isInteger(parsedEpisode) ||
    parsedEpisode < 1 ||
    !Number.isFinite(parsedRating) ||
    parsedRating < 0.5 ||
    parsedRating > 10 ||
    parsedRating * 2 !== Math.round(parsedRating * 2)
  ) {
    return res.status(400).json({
      ok: false,
      message: "Choose a rating from 0.5 to 10 in half-point increments.",
    });
  }

  try {
    const response = await rateShow(
      guestSessionId,
      showId,
      String(parsedSeason),
      String(parsedEpisode),
      String(parsedRating),
    );
    const result = (await response.json().catch(() => ({}))) as UpstreamRatingResponse;

    if (!response.ok || result.success === false) {
      return res
        .status(response.status >= 400 && response.status < 500 ? response.status : 502)
        .json({
          ok: false,
          message: result.status_message || "TMDB could not accept this rating.",
        });
    }

    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(502).json({
      ok: false,
      message: "Could not submit your rating. Please try again.",
    });
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const [showId, command] = req.query.show as string[];

  if (!command) {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ message: "Method not allowed." });
    }
    return handleGetShow(req, res, showId);
  }

  switch (command) {
    case "rate":
      return handleRateShow(req, res, showId);
    default:
      return res.status(404).json({ message: "Not found." });
  }
}
