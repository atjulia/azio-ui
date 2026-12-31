'use client';

import { RingFigure } from '../../utils/ChartFigure.js';
import type { ChartFigureProps } from '../../utils/ChartFigure.js';
import { toArc } from '../../utils/arcs.js';
import { warnAboutColors } from '../../utils/chart.js';
import type { ChartItem } from '../../utils/chart.js';
import { clamp, toAmount } from '../../utils/clamp.js';

export interface ProgressRingsItem extends ChartItem {
  /** What `value` is when complete. 100 by default. */
  max?: number;
}

export interface ProgressRingsProps extends ChartFigureProps {
  /** The goals, from the outer ring to the inner one. Up to 4 are easy to read. */
  data: readonly ProgressRingsItem[];
}

/** How wide the middle is when something goes in it, in a drawing that is 100 wide. */
const CENTER = 44;

/**
 * Progress of a few goals that go together, one ring for each. For a single one, use `ProgressRing`. To
 * compare them with each other, `ProgressBar`: a ring that is further out is longer for the same value.
 *
 * ```tsx
 * <ProgressRings
 *   label="Activity today"
 *   data={[
 *     { label: 'Move', value: 420, max: 600, valueText: '420 kcal' },
 *     { label: 'Exercise', value: 25, max: 30, valueText: '25 min' },
 *   ]}
 * />
 * ```
 */
export function ProgressRings({
  data,
  size = 'lg',
  legend = 'cards',
  children,
  ...props
}: ProgressRingsProps) {
  if (process.env.NODE_ENV !== 'production') warnAboutColors('ProgressRings', data.length);

  // In a drawing that is 100 wide. With many, they get thinner to fit, and with something in the middle,
  // they leave it the room of a `CENTER`.
  const hasCenter = children != null && children !== false;
  const thickness = Math.min(
    10,
    hasCenter ? (50 - CENTER / 2) / (1.5 * data.length - 0.5) : 32 / data.length,
  );
  const rings = data.map(({ value, max: complete = 100 }, index) => {
    const radius = 50 - thickness / 2 - index * thickness * 1.5;
    const max = toAmount(complete);
    const percent = max > 0 ? (clamp(value, max) / max) * 100 : 0;
    return { radius, arc: toArc(0, percent, (thickness / (2 * Math.PI * radius)) * 100) };
  });
  return (
    <RingFigure
      {...props}
      size={size}
      legend={legend}
      items={data}
      rings={rings}
      thickness={thickness}
      hasOwnTracks
    >
      {children}
    </RingFigure>
  );
}
