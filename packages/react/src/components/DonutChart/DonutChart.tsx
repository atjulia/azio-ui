'use client';

import { RingFigure } from '../../utils/ChartFigure.js';
import type { ChartFigureProps } from '../../utils/ChartFigure.js';
import { toArcs } from '../../utils/arcs.js';
import { warnAboutColors } from '../../utils/chart.js';
import type { ChartItem } from '../../utils/chart.js';

export interface DonutChartItem extends ChartItem {
  /** How much this part could be, when it has a limit of its own. What is missing stays empty. */
  max?: number;
}

export interface DonutChartProps extends ChartFigureProps {
  /** The parts, up to 6. Put the small ones together, as "Others". */
  data: readonly DonutChartItem[];
  /** The whole, when the parts do not fill it. By default, all of them together. */
  max?: number;
}

/** Thickness of the line and space between the parts, in a drawing that is 100 wide. */
const THICKNESS = 15;
const GAP = 2;

/**
 * How a whole is divided, at a glance. The main number goes in the middle. To compare parts of a similar
 * size, use a `BarChart`, or only the numbers. For one value and its goal, `ProgressRing`.
 *
 * ```tsx
 * <DonutChart
 *   label="Storage"
 *   max={128}
 *   data={[
 *     { label: 'Photos', value: 48, valueText: '48 GB' },
 *     { label: 'Apps', value: 24, valueText: '24 GB' },
 *   ]}
 * >
 *   72 GB
 * </DonutChart>
 * ```
 */
export function DonutChart({ data, max = 0, ...props }: DonutChartProps) {
  if (process.env.NODE_ENV !== 'production') warnAboutColors('DonutChart', data.length);

  const radius = 50 - THICKNESS / 2;
  const toShare = 100 / (2 * Math.PI * radius);
  const arcs = toArcs(data, max, THICKNESS * toShare, GAP * toShare);
  return (
    <RingFigure
      {...props}
      items={data}
      rings={arcs.map((arc) => ({ radius, arc }))}
      thickness={THICKNESS}
    />
  );
}
