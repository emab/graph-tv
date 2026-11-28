import * as d3 from "d3";

export const ratingColorStops = ["#fda4af", "#fcd34d", "#67e8f9"] as const;

export const createRatingColorScale = (values: number[]): ((rating: number) => string) => {
  const ratings = values.map(Number).filter(Number.isFinite);
  const minimum = d3.min(ratings) ?? 0;
  const maximum = d3.max(ratings) ?? 10;
  const average = d3.mean(ratings) ?? 5;

  if (minimum === maximum) return () => ratingColorStops[1];

  return d3
    .scaleLinear<string>()
    .domain([minimum, average, maximum])
    .range([...ratingColorStops])
    .clamp(true);
};

const ratingColorScale = d3
  .scaleLinear<string>()
  .domain([0, 0.6, 0.8, 1])
  .range([ratingColorStops[0], ratingColorStops[0], ratingColorStops[1], ratingColorStops[2]])
  .clamp(true);

const deviationColorScale = d3
  .scaleLinear<string>()
  .domain([0, 0.75, 2])
  .range([ratingColorStops[2], ratingColorStops[1], ratingColorStops[0]])
  .clamp(true);

export const interpolateRating = (normalizedRating: number) => ratingColorScale(normalizedRating);

export const interpolateStandardDeviation = (deviation: number) => deviationColorScale(deviation);
