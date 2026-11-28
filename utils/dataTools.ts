import { EpisodeData, SeasonAverageData } from '@/types/searchResult';

export const getBest =
  <T extends { rating: number }>(type: keyof T) =>
  (data: T[]) => {
    let number: T[keyof T];
    let rating = -1;
    data.forEach((val) => {
      if (Number(val.rating) > rating) {
        rating = Number(val.rating);
        number = val[type]!;
      }
    });
    return data.find((d) => d[type] === number)!;
  };

export const getWorst =
  <T extends { rating: number }>(type: keyof T) =>
  (data: T[]) => {
    let number: T[keyof T];
    let rating = 11;
    data.forEach((val) => {
      if (Number(val.rating) < rating) {
        rating = Number(val.rating);
        number = val[type];
      }
    });
    return data.find((d) => d[type] === number)!;
  };

export const getBestEpisode = getBest<EpisodeData>('episode');
export const getWorstEpisode = getWorst<EpisodeData>('episode');
export const getBestSeason = getBest<SeasonAverageData>('season');
export const getWorstSeason = getWorst<SeasonAverageData>('season');

export const normalizer = (min: number, max: number) => (value: number) =>
  (value - min) / (max - min);

export const calculateStandardDeviation = (values: number[]): number => {
  const validValues = values.filter(Number.isFinite);
  if (!validValues.length) return 0;

  const mean =
    validValues.reduce((total, value) => total + value, 0) / validValues.length;
  const variance =
    validValues.reduce((total, value) => total + (value - mean) ** 2, 0) /
    validValues.length;

  return Math.sqrt(variance);
};

export const getRatingDomain = (ratings: number[]): [number, number] => {
  const validRatings = ratings
    .filter(Number.isFinite)
    .map((rating) => Math.min(10, Math.max(0, rating)));

  if (!validRatings.length) return [0, 10];

  const minRating = Math.min(...validRatings);
  const maxRating = Math.max(...validRatings);
  const padding = Math.max(0.5, (maxRating - minRating) * 0.2);
  let lower = Math.max(0, minRating - padding);
  let upper = Math.min(10, maxRating + padding);

  if (upper - lower < 1) {
    if (lower === 0) upper = Math.min(10, lower + 1);
    else if (upper === 10) lower = Math.max(0, upper - 1);
    else {
      const midpoint = (lower + upper) / 2;
      lower = midpoint - 0.5;
      upper = midpoint + 0.5;
    }
  }

  return [lower, upper];
};
