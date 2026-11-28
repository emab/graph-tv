import React, {
  Dispatch,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import * as d3 from 'd3';
import { createLOBF } from '@/utils/createLOBF';
import { getBest, getRatingDomain, getWorst, normalizer } from '@/utils/dataTools';
import { Data } from '@/types/graphData';
import { useRouter } from 'next/router';

const margin = { top: 12, right: 18, bottom: 28, left: 42 };

export type RateEpisodeState = {
  season: number;
  episode: number;
};

type GraphProps = {
  title: string;
  data: Data[];
  xLabel: string;
  height: number;
  width: number;
  getTooltipHtml: (d: Data) => string;
  id?: string;
  setShowRatingModal?: Dispatch<
    React.SetStateAction<RateEpisodeState | undefined>
  >;
  children?: ReactNode;
};

export const Graph = <T,>({
  title,
  data,
  xLabel,
  height,
  width,
  getTooltipHtml,
  id,
  setShowRatingModal,
  children,
}: GraphProps) => {
  const { push } = useRouter();
  const d3Container = useRef(null);
  const graphHeight = useMemo(
    () => height - margin.top - margin.bottom,
    [height]
  );
  const graphWidth = useMemo(() => width - margin.left - margin.right, [width]);

  const worstRating = useMemo(
    () =>
      getWorst<Data & { rating: number }>('x')(
        data.map((data) => ({ ...data, rating: data.y }))
      ).rating,
    [data]
  );

  const bestRating = useMemo(
    () =>
      getBest<Data & { rating: number }>('x')(
        data.map((data) => ({ ...data, rating: data.y }))
      ).y,
    [data]
  );

  const normalizeRating = useCallback(
    (rating: number) => normalizer(worstRating, bestRating)(rating) / 1.2,
    [bestRating, worstRating]
  );

  useEffect(() => {
    if (d3Container.current && data) {
      d3.select(d3Container.current).selectAll('*').remove();

      const tooltip = d3.select('div.tooltip');

      const svg = d3
        .select(d3Container.current)
        .append('g')
        .attr('class', 'chart-content')
        .attr('transform', `translate(${margin.left}, ${margin.top})`);

      const x = d3
        .scalePoint<number>()
        .domain(data.map((val) => val.x))
        .range([0, graphWidth]);

      svg
        .append('g')
        .attr('id', 'xaxis')
        .attr('transform', `translate(0, ${graphHeight})`)
        .attr('class', 'chart-axis')
        .call(
          d3
            .axisBottom(x)
            .tickValues(d3.range(1, data.length + 1, data.length > 15 ? 4 : 1))
        )
        .select('.domain')
        .remove();

      const y = d3
        .scaleLinear()
        .domain(getRatingDomain(data.map(({ y }) => y)))
        .range([graphHeight, 0]);

      createLOBF(data, svg, x, y, '#67e8f9');

      svg
        .append('g')
        .attr('id', 'yaxis')
        .call(
          d3
            .axisLeft(y)
            .ticks(5)
            .tickSizeInner(-graphWidth)
            .tickPadding(8)
        )
        .select('.domain')
        .remove()
        .select('.tick')
        .style('opacity', '0.1');

      // add the dots with tooltips
      svg
        .selectAll('dot')
        .data(data)
        .enter()
        .append('circle')
        .attr('r', 5)
        .attr('cx', (d) => x(d.x) ?? '')
        .attr('cy', (d) => y(d.y))
        .attr('fill', (d) => d3.interpolateRdBu(normalizeRating(d.y)))
        .style('cursor', 'pointer')
        .on('mouseover', function (event, d) {
          d3.select(this).transition().duration(150).attr('r', 8);
          tooltip
            .style('border-color', d3.interpolateRdBu(normalizeRating(d.y)))
            .transition()
            .duration(200)
            .style('opacity', 0.9)
            .style('display', 'block');
          tooltip
            .html(getTooltipHtml(d))
            .style(
              'left',
              (window.innerWidth - event.clientX > 200
                ? event.clientX + 20
                : event.clientX - 130) + 'px'
            )
            .style('top', event.clientY - 28 + 'px')
            .style('position', 'fixed')
            .style('z-index', '10');
        })
        .on('mouseout', function () {
          d3.select(this).transition().duration(200).attr('r', 5);
          tooltip.transition().duration(500).style('opacity', 0);
        })
        .on('click', function (e, d) {
          if (d.extra?.season && d.extra?.jumpToSeasonOnClick) {
            return push(`#season-${d.extra.season}`);
          }
          d3.select(this)
            .transition()
            .duration(200)
            .attr('r', 20)
            .transition()
            .duration(150)
            .attr('r', 8);
          tooltip.transition().duration(100).style('opacity', 0);
          setShowRatingModal?.({
            season: d.extra.season,
            episode: d.x,
          });
        });

      // Y-axis label
      svg
        .append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', 0 - margin.left)
        .attr('x', 0 - graphHeight / 2)
        .attr('dy', '1em')
        .style('text-anchor', 'middle')
        .attr('class', 'fill-white text-sm')
        .style('opacity', '60%')
        .text('Rating');

      const handleScroll = () => {
        svg.selectAll('circle').transition().duration(200).attr('r', 5);
      };

      document.addEventListener('scroll', handleScroll);

      return () => {
        document.removeEventListener('scroll', handleScroll);
      };
    }
  }, [
    data,
    getTooltipHtml,
    graphHeight,
    graphWidth,
    normalizeRating,
    push,
    setShowRatingModal,
    xLabel,
  ]);

  return (
    <div
      id={id}
      className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-900/55 pb-0 shadow-xl shadow-black/15 sm:mt-7"
    >
      {title && (
        <h2 className="px-5 pt-4 text-center text-lg font-semibold tracking-tight text-white sm:text-xl">
          {title}
        </h2>
      )}
      <svg width={width} height={height} ref={d3Container} className="block max-w-full" />
      <div className="pb-3 text-center text-xs text-slate-500">{xLabel}</div>
      {children}
    </div>
  );
};
