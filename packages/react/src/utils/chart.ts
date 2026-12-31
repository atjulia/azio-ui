import { useState } from 'react';
import type { CategoryColor } from '../styles/category.js';
import { warn } from './warn.js';

export interface ChartItem {
  /** Says what it is, along with the color, which is not enough on its own. */
  label: string;
  value: number;
  /** The value as people read it, such as "7h 50m". */
  valueText: string;
  /**
   * By default, each item takes the next color, in an order that color blind people can tell apart. Set it
   * when the items change, for each one to keep its color.
   */
  color?: CategoryColor;
}

/** Up to here, neighbors are told apart with any kind of color vision: see `chart.test.ts`. */
export const CHART_COLORS = ['blue', 'teal', 'orange', 'pink', 'purple', 'green'] as const;

export function colorOf({ color }: Pick<ChartItem, 'color'>, index: number): CategoryColor {
  return color ?? CHART_COLORS[index % CHART_COLORS.length]!;
}

export function warnAboutColors(component: string, count: number) {
  if (count > CHART_COLORS.length)
    warn(
      `${component} has colors for ${CHART_COLORS.length} items, and got ${count}. ` +
        'Put the smallest ones together, or use a Table.',
    );
}

/** The item under the pointer, in the drawing or in the legend: the others step back. */
export function useHighlight(count: number) {
  const [active, setActive] = useState<number | null>(null);
  // It went away with the pointer over it, which then never leaves it.
  if (active !== null && active >= count) setActive(null);
  return (index: number) => ({
    onPointerEnter: () => setActive(index),
    onPointerLeave: () => setActive(null),
    'data-dimmed': (active !== null && active !== index) || undefined,
  });
}
