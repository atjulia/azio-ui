'use client';

import type { ComponentPropsWithRef, ReactNode } from 'react';
import '../styles/category.css';
import '../styles/chart.css';
import '../styles/visually-hidden.css';
import { colorOf, useHighlight } from './chart.js';
import type { ChartItem } from './chart.js';
import type { Arc } from './arcs.js';
import { cx } from './cx.js';

export interface ChartFigureProps extends Omit<ComponentPropsWithRef<'figure'>, 'children'> {
  /** What the chart is about. Read by the screen reader, before the values. */
  label: string;
  size?: 'sm' | 'md' | 'lg';
  /**
   * The names and the values, which the screen reader always reads.
   * - `list`: one per line, below the chart.
   * - `cards`: side by side, above the chart.
   * - `hidden`: not on screen. Show the names and the values somewhere else.
   */
  legend?: 'list' | 'cards' | 'hidden';
  /** What goes in the middle, usually the main number. */
  children?: ReactNode;
}

export interface Ring {
  radius: number;
  arc: Arc | null;
}

interface RingFigureProps extends ChartFigureProps {
  items: readonly ChartItem[];
  /** One for each item. */
  rings: readonly Ring[];
  /** Thickness of the line, in a drawing that is 100 wide. */
  thickness: number;
  /** One background for each ring, in its color, instead of a single one. */
  hasOwnTracks?: boolean;
}

/** Base of `DonutChart` and `ProgressRings`: the drawing is for the eyes, and the legend, for everyone. */
export function RingFigure({
  label,
  size = 'md',
  legend = 'list',
  items,
  rings,
  thickness,
  hasOwnTracks = false,
  className,
  children,
  ...props
}: RingFigureProps) {
  const highlight = useHighlight(items.length);
  // As a share of the drawing, with some room around what goes there.
  const inner = Math.min(50 - thickness / 2, ...rings.map(({ radius }) => radius)) - thickness / 2;
  const center = { maxInlineSize: `${2 * inner * 0.86}%` };
  const circle = ({ radius, arc }: Ring, className: string) => (
    <circle
      className={className}
      cx="50"
      cy="50"
      r={radius}
      strokeWidth={thickness}
      {...(arc && {
        pathLength: 100,
        strokeDasharray: `${arc.dash} 200`,
        strokeDashoffset: -arc.offset,
      })}
    />
  );

  return (
    <figure
      {...props}
      aria-label={label}
      className={cx('azio-chart azio-ring-chart', className)}
      data-size={size}
      data-legend={legend}
    >
      <div className="azio-ring-chart__plot">
        <svg aria-hidden="true" className="azio-ring-chart__rings" viewBox="0 0 100 100">
          {!hasOwnTracks &&
            circle({ radius: 50 - thickness / 2, arc: null }, 'azio-ring-chart__track')}
          {items.map((item, index) => (
            <g
              key={index}
              {...highlight(index)}
              className="azio-category azio-chart__mark"
              data-color={colorOf(item, index)}
            >
              {hasOwnTracks && circle({ ...rings[index]!, arc: null }, 'azio-ring-chart__track')}
              {rings[index]!.arc && circle(rings[index]!, 'azio-ring-chart__fill')}
            </g>
          ))}
        </svg>
        {children != null && (
          <div className="azio-ring-chart__center" style={center}>
            {children}
          </div>
        )}
      </div>
      {items.length > 0 && (
        <dl className={legend === 'hidden' ? 'azio-visually-hidden' : 'azio-chart-legend'}>
          {items.map((item, index) => (
            <div
              key={index}
              {...highlight(index)}
              className="azio-category azio-chart-legend__item"
              data-color={colorOf(item, index)}
            >
              <dt className="azio-chart-legend__label">{item.label}</dt>
              <dd className="azio-chart-legend__value">{item.valueText}</dd>
            </div>
          ))}
        </dl>
      )}
    </figure>
  );
}
