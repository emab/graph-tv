export type SearchResult = {
  id: number;
  name: string;
  poster_path: string | null;
  vote_average: number;
};

export type SeasonAverageData = { season: number; rating: number };

export type EpisodeData = {
  name: string;
  overview?: string;
  episode: number;
  rating: number;
  overallEpisode: number;
  season: number;
};

export type SeasonEpisodeData = EpisodeData[];
