import { useEffect, useState } from 'react';
import * as d3 from 'd3';
import { Search } from '@/components/Search';
import { useQuery } from 'react-query';
import GraphDisplay, { Data } from '@/components/GraphDisplay';
import { FloatingLinks } from '@/components/FloatingLinks';
import { Welcome } from '@/components/Welcome';
import { Loading } from '@/components/Loading';
import { NoData } from '@/NoData';
import { SelectionInfo } from '@/components/SelectionInfo';
import { useRouter } from 'next/router';
import { FaChevronDown } from 'react-icons/fa';
import cx from 'classnames';
import { useSearchParams } from '@/hooks/useSearchParams';

const getSeasonData = async (id: number | undefined) => {
  if (typeof id !== 'number') return Promise.resolve(null);
  const response = await fetch(`/api/show/${id}`);
  return await response.json();
};

export default function Home() {
  const { query, asPath } = useRouter();
  const [selectedShowId, setSelectedShowId] = useState<number>();
  const [showSearch, setShowSearch] = useState(true);
  const { setParam } = useSearchParams();

  useEffect(() => {
    if (query?.showId) {
      if (!isNaN(Number(query.showId))) {
        setSelectedShowId(Number(query.showId));
      }
    }
  }, [query, asPath]);

  useEffect(() => {
    d3.select('body').append('div').attr('class', 'tooltip');

    return () => {
      Array.from(document.getElementsByClassName('tooltip')).forEach((el) =>
        el.remove()
      );
    };
  }, []);

  const { data, isLoading } = useQuery<Data>(
    ['getSeasonData', selectedShowId],
    () => getSeasonData(selectedShowId),
    {
      enabled: !!selectedShowId,
      onSuccess: () => {
        selectedShowId && setParam('showId', selectedShowId);
        setShowSearch(false);
      },
    }
  );

  useEffect(() => {
    const season = asPath.split('#')[1];

    if (season && !!data) {
      document.getElementById(season)?.scrollIntoView();
    }
  }, [asPath, data]);

  const episodeCount =
    data?.seasonEpisodeRatings.reduce((acc, next) => acc + next.length, 0) ?? 0;

  return (
    <>
      <div className="min-h-screen overflow-hidden">
        <FloatingLinks />
        <div
          className={cx(
            'relative border-b border-white/[0.06] px-5 pt-8 pb-7 sm:pt-12 sm:pb-10',
            !showSearch && 'pb-6'
          )}
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
            <button
              className="group flex items-center gap-3 text-left"
              onClick={() => setShowSearch(!showSearch)}
              aria-expanded={showSearch}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-cyan-200/20 bg-cyan-300/10 text-sm font-bold tracking-tight text-cyan-200 shadow-lg shadow-cyan-950/20">
                TV
              </span>
              <span>
                <span className="block text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Graph TV
                </span>
              </span>
              <FaChevronDown
                className={cx(
                  'ml-1 text-xs text-slate-500 transition-transform group-hover:text-cyan-200',
                  showSearch && 'rotate-180'
                )}
              />
            </button>

            {showSearch && (
              <div className="mt-7 w-full animate-[fade-in_300ms_ease-out]">
                <Search setSelectedShowId={setSelectedShowId} />
              </div>
            )}
          </div>
        </div>
        {data && selectedShowId ? (
          data.seasonEpisodeRatings.length ? (
            <>
              <SelectionInfo
                selectedName={data.name}
                episodeCount={episodeCount}
                seasonCount={data.seasonAverageRatings.length}
                overallRating={data.averageRating}
              />
              <GraphDisplay data={data} showId={selectedShowId} />
            </>
          ) : (
            <NoData />
          )
        ) : isLoading ? (
          <Loading />
        ) : (
          <Welcome />
        )}
      </div>
    </>
  );
}
