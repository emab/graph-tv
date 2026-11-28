import React, { useEffect, useRef, useState } from 'react';
import { SeasonAverageData, SeasonEpisodeData } from '@/types/searchResult';
import { Graph, RateEpisodeState } from './Graph';
import { SeasonHighlights } from '@/components/SeasonHighlights';
import { ShowHighlights } from './ShowHighlights';
import { AllEpisodeGraph } from './AllEpisodeGraph';
import { AllEpisodeSummary } from '@/components/AllEpisodeSummary';
import { SeasonSelector } from '@/components/SeasonSelector';
import { Modal } from '@/components/Modal';
import { RateEpisode } from './RateEpisode';
import {
  EpisodeSearch,
  EpisodeSearchSelection,
} from '@/components/EpisodeSearch';

const getGraphWidth = (container: HTMLDivElement): number => {
  const styles = window.getComputedStyle(container);
  const horizontalPadding =
    Number.parseFloat(styles.paddingLeft) +
    Number.parseFloat(styles.paddingRight);

  return container.clientWidth - horizontalPadding - 2;
};

export type Data = {
  name: string;
  overview?: string;
  posterPath?: string | null;
  averageRating: number;
  seasonAverageRatings: SeasonAverageData[];
  seasonEpisodeRatings: SeasonEpisodeData[];
};

const GraphDisplay = ({ data, showId }: { data: Data; showId: number }) => {
  const ref = useRef(null);
  const [graphWidth, setGraphWidth] = useState(0);
  const [showRatingModal, setShowRatingModal] = useState<RateEpisodeState>();
  const [selectedEpisode, setSelectedEpisode] =
    useState<EpisodeSearchSelection>();

  useEffect(() => {
    const currentRef = ref.current;
    if (!currentRef) {
      return;
    }
    const updateGraphWidth = () => {
      setGraphWidth(getGraphWidth(currentRef));
    };

    window.addEventListener('resize', updateGraphWidth);

    return () => {
      window.removeEventListener('resize', updateGraphWidth);
    };
  }, []);

  useEffect(() => {
    if (ref.current) {
      setGraphWidth(getGraphWidth(ref.current));
    }
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-8" ref={ref}>
      {!!showRatingModal && (
        <Modal
          label="Rate episode"
          handleClose={() => setShowRatingModal(undefined)}
        >
          <div className="px-5 pb-6 sm:px-7 sm:pb-7">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200/70">
                Season {showRatingModal.season} · Episode {showRatingModal.episode}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Rate this episode
              </h2>
              <p className="mt-2 text-base text-slate-300">
                {data.seasonEpisodeRatings
                  .flat()
                  .find(
                    (episode) =>
                      episode.season === showRatingModal.season &&
                      episode.episode === showRatingModal.episode
                  )?.name ?? 'Episode'}
              </p>
            </div>
            <div>
              <RateEpisode
                episode={showRatingModal.episode}
                season={showRatingModal.season}
                showId={showId}
              />
            </div>
          </div>
        </Modal>
      )}
      <EpisodeSearch
        seasons={data.seasonEpisodeRatings}
        onEpisodeSelect={setSelectedEpisode}
      />
      <AllEpisodeGraph
        id="all-episodes"
        shareShowId={showId}
        title=""
        getTooltipHtml={(d) =>
          `<span class='font-bold'>Season ${d.extra.season}</span></br><span class='font-bold'>Episode ${d.extra.actualEpisode}</span></br><span class='font-medium'>${d.extra.name}</span></br><span class='text-neutral-200'>Episode: ${d.x}</span></br><span class='text-neutral-200'>Rating: ${d.y}</span>`
        }
        width={graphWidth}
        height={300}
        xLabel="Episode"
        data={data.seasonEpisodeRatings.map((season, index) =>
          season.map((episode) => ({
            x: episode.overallEpisode,
            y: episode.rating,
            extra: {
              name: episode.name,
              season: index + 1,
              actualEpisode: episode.episode,
              jumpToSeasonOnClick: false,
            },
          }))
        )}
        setShowRatingModal={setShowRatingModal}
      >
        <AllEpisodeSummary data={data.seasonEpisodeRatings} />
      </AllEpisodeGraph>
      <SeasonSelector seasonCount={data.seasonAverageRatings.length} />
      <div className="mb-4 mt-10">
        <h2 className="text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Average season ratings
        </h2>
      </div>
      <Graph
        id="season-averages"
        shareShowId={showId}
        title=""
        data={
          data.seasonAverageRatings.map((d) => ({
            x: d.season,
            y: d.rating,
            extra: {
              season: d.season,
              name: '',
              actualEpisode: 0,
              jumpToSeasonOnClick: true,
            },
          })) ?? []
        }
        xLabel="Season"
        getTooltipHtml={(d) => `Season: ${d.x}</br>Rating: ${d.y}`}
        width={graphWidth}
        height={260}
      >
        <ShowHighlights seasonData={data.seasonAverageRatings} />
      </Graph>
      <div className="mt-10 pb-2">
        <div className="mb-4">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl">Season ratings</h2>
        </div>
        {data?.seasonEpisodeRatings.map((seasonEpisodes, index) => {
          return (
            <div key={seasonEpisodes.map((sep) => sep.rating).join('-')}>
              <Graph
                title={`Season ${index + 1}`}
                data={seasonEpisodes.map((value) => ({
                  x: value.episode,
                  y: value.rating,
                  extra: {
                    name: value.name,
                    season: index + 1,
                    actualEpisode: value.overallEpisode,
                    jumpToSeasonOnClick: false,
                  },
                }))}
                xLabel="Episode"
                getTooltipHtml={(d) =>
                  `<span class='font-bold'>${d.extra?.name}</span></br><span class='text-neutral-200'>Episode: ${d.x}</span></br><span class='text-neutral-200'>Rating: ${d.y}</span>`
                }
                width={graphWidth}
                height={280}
                id={`season-${index + 1}`}
                shareShowId={showId}
                selectedEpisode={
                  selectedEpisode?.seasonIndex === index + 1
                    ? selectedEpisode.episode
                    : undefined
                }
                key={`season-${index + 1}`}
                setShowRatingModal={setShowRatingModal}
              >
                <SeasonHighlights seasonEpisodes={seasonEpisodes} />
              </Graph>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GraphDisplay;
