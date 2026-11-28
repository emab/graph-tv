import React, {
  Dispatch,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import * as d3 from 'd3';
import { createLOBF } from '@/utils/createLOBF';
import { getRatingDomain } from '@/utils/dataTools';
import { Data } from '@/types/graphData';
import { useRouter } from 'next/router';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import { ratingColorStops } from '@/utils/interpolateRating';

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
  shareShowId?: number;
  selectedEpisode?: number;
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
  shareShowId,
  selectedEpisode,
  setShowRatingModal,
  children,
}: GraphProps) => {
  const { push } = useRouter();
  const d3Container = useRef<SVGSVGElement | null>(null);
  const graphHeight = useMemo(
    () => height - margin.top - margin.bottom,
    [height]
  );
  const graphWidth = useMemo(() => width - margin.left - margin.right, [width]);
  const ratingColor = useMemo<(rating: number) => string>(() => {
    const ratings = data.map(({ y }) => y);
    const minimum = d3.min(ratings) ?? 0;
    const maximum = d3.max(ratings) ?? 10;
    const average = d3.mean(ratings) ?? 5;

    if (minimum === maximum) return () => ratingColorStops[1];

    return d3
      .scaleLinear<string>()
      .domain([minimum, average, maximum])
      .range([...ratingColorStops])
      .clamp(true);
  }, [data]);

  useEffect(() => {
    if (!d3Container.current || !data) return;

    d3.select(d3Container.current).selectAll('*').remove();
    const tooltip = d3.select('div.tooltip');
    const svg = d3
      .select(d3Container.current)
      .append('g')
      .attr('class', 'chart-content')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const x = d3
      .scalePoint<number>()
      .domain(data.map((value) => value.x))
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
      .domain(getRatingDomain(data.map(({ y: rating }) => rating)))
      .range([graphHeight, 0]);

    createLOBF(data, svg, x, y, '#64748b');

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

    const showTooltip = (d: Data, pointX: number, pointY: number) => {
      const left = Math.max(
        8,
        window.innerWidth - pointX > 220 ? pointX + 16 : pointX - 220
      );
      const top = Math.min(
        window.innerHeight - 80,
        Math.max(8, pointY - 28)
      );

      tooltip
        .style('border-color', ratingColor(d.y))
        .style('display', 'block')
        .style('position', 'fixed')
        .style('z-index', '10')
        .html(getTooltipHtml(d))
        .style('left', `${left}px`)
        .style('top', `${top}px`)
        .transition()
        .duration(150)
        .style('opacity', 0.95);
    };

    const showSelectedTooltip = () => {
      if (selectedEpisode === undefined) return;

      const selectedPoint = svg
        .selectAll<SVGCircleElement, Data>('circle')
        .filter((d) => d.x === selectedEpisode);
      const node = selectedPoint.node();
      if (!node) return;

      const bounds = node.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
        tooltip.transition().duration(150).style('opacity', 0);
        return;
      }

      showTooltip(
        selectedPoint.datum(),
        bounds.left + bounds.width / 2,
        bounds.top + bounds.height / 2
      );
    };

    svg
      .selectAll('dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('r', (d) => (d.x === selectedEpisode ? 8 : 5.5))
      .attr('cx', (d) => x(d.x) ?? '')
      .attr('cy', (d) => y(d.y))
      .attr('fill', (d) => ratingColor(d.y))
      .attr('stroke', (d) => (d.x === selectedEpisode ? '#67e8f9' : '#080e19'))
      .attr('stroke-width', (d) => (d.x === selectedEpisode ? 2.5 : 1.5))
      .attr('stroke-opacity', 1)
      .style('cursor', 'pointer')
      .on('mouseover', function (event, d) {
        d3.select(this)
          .raise()
          .transition()
          .duration(150)
          .attr('r', d.x === selectedEpisode ? 9 : 8);
        showTooltip(d, event.clientX, event.clientY);
      })
      .on('mouseout', function (_event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', d.x === selectedEpisode ? 8 : 5.5)
          .attr('stroke', d.x === selectedEpisode ? '#67e8f9' : '#080e19')
          .attr('stroke-width', d.x === selectedEpisode ? 2.5 : 1.5);
        if (d.x === selectedEpisode) showSelectedTooltip();
        else tooltip.transition().duration(500).style('opacity', 0);
      })
      .on('click', function (_event, d) {
        if (d.extra?.season && d.extra?.jumpToSeasonOnClick) {
          return push(`#season-${d.extra.season}`);
        }

        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 20)
          .transition()
          .duration(150)
          .attr('r', d.x === selectedEpisode ? 9 : 8);
        tooltip.transition().duration(100).style('opacity', 0);
        setShowRatingModal?.({
          season: d.extra.season,
          episode: d.x,
        });
      });

    if (selectedEpisode !== undefined) {
      svg
        .selectAll<SVGCircleElement, Data>('circle')
        .filter((d) => d.x === selectedEpisode)
        .raise()
        .attr('r', 8)
        .attr('stroke', '#67e8f9')
        .attr('stroke-width', 2.5);
      showSelectedTooltip();
    }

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
      svg
        .selectAll<SVGCircleElement, Data>('circle')
        .transition()
        .duration(200)
        .attr('r', (d) => (d.x === selectedEpisode ? 8 : 5.5));
      if (selectedEpisode !== undefined) {
        window.requestAnimationFrame(showSelectedTooltip);
      }
    };

    document.addEventListener('scroll', handleScroll);
    return () => document.removeEventListener('scroll', handleScroll);
  }, [
    data,
    getTooltipHtml,
    graphHeight,
    graphWidth,
    ratingColor,
    push,
    selectedEpisode,
    setShowRatingModal,
    xLabel,
  ]);

  return (
    <div
      id={id}
      className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-900/55 pb-0 shadow-xl shadow-black/15 sm:mt-7"
    >
      {(title || (id && shareShowId)) && (
        <div className="flex min-h-11 items-center justify-between gap-3 px-4 pt-3 sm:px-5">
          {title ? (
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {id && shareShowId && (
            <CopyLinkButton
              showId={shareShowId}
              anchor={id}
              label="Copy chart link"
            />
          )}
        </div>
      )}
      <svg
        width={width}
        height={height}
        ref={d3Container}
        className="block max-w-full"
      />
      <div className="pb-3 text-center text-xs text-slate-500">{xLabel}</div>
      {children}
    </div>
  );
};
