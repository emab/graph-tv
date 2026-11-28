import * as d3 from 'd3';

export const ratingColorStops = ['#fda4af', '#fcd34d', '#67e8f9'] as const;

const ratingColorScale = d3
  .scaleLinear<string>()
  .domain([0, 0.6, 0.8, 1])
  .range([
    ratingColorStops[0],
    ratingColorStops[0],
    ratingColorStops[1],
    ratingColorStops[2],
  ])
  .clamp(true);

const deviationColorScale = d3
  .scaleLinear<string>()
  .domain([0, 0.75, 2])
  .range([ratingColorStops[2], ratingColorStops[1], ratingColorStops[0]])
  .clamp(true);

export const interpolateRating = (normalizedRating: number) =>
  ratingColorScale(normalizedRating);

export const interpolateStandardDeviation = (deviation: number) =>
  deviationColorScale(deviation);
