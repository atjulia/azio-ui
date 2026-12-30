import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import type { ChartItem } from '../../utils/chart.js';
import { clamp } from '../../utils/clamp.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import '../../styles/chart.css';
import '../../styles/visually-hidden.css';
import './BarChart.css';

export type BarChartItem = Omit<ChartItem, 'color'>;

export interface BarChartProps extends Omit<ComponentPropsWithRef<'figure'>, 'children' | 'color'> {
  /** What the chart is about. Read by the screen reader, before the values. */
  label: string;
  /**
   * In the order of the screen. Use short names, which stay on one line. With more than 12 bars, only some
   * of the names show.
   */
  data: readonly BarChartItem[];
  /** The top of the chart, such as a goal. By default, the largest value. */
  max?: number;
  /** One for all the bars: they are about the same thing. By default, the accent color. */
  color?: CategoryColor;
  /**
   * Shows each value only with the pointer over its bar, as it already is where they do not fit. Say what
   * matters in the text: the keyboard does not get to them.
   */
  hideValues?: boolean;
}

const MAX_NAMES = 12;

/**
 * Compares the same measure over time or between a few things. From zero up: negative values count as zero.
 * The height comes from `style`, 14rem by default.
 *
 * ```tsx
 * <BarChart
 *   label="Sleep in the last days"
 *   max={8}
 *   data={[
 *     { label: 'Mon', value: 7.5, valueText: '7h 30m' },
 *     { label: 'Tue', value: 6, valueText: '6h' },
 *   ]}
 * />
 * ```
 */
export function BarChart({
  label,
  data,
  max,
  color,
  hideValues = false,
  className,
  ...props
}: BarChartProps) {
  const values = data.map(({ value }) => clamp(value, Infinity));
  // With many bars, only some of the names fit. The others show along with the value.
  const step = Math.ceil(data.length / MAX_NAMES);
  const top = clamp(max ?? Math.max(...values, 0), Infinity);

  return (
    <figure
      {...props}
      aria-label={label}
      className={cx('azio-category azio-chart azio-bar-chart', className)}
      data-color={color}
      data-values={hideValues ? 'hidden' : undefined}
    >
      {data.length > 0 && (
        <dl className="azio-bar-chart__bars">
          {data.map((item, index) => {
            const value = values[index]!;
            const hasName = index % step === 0;
            return (
              <div key={index} className="azio-bar-chart__column">
                <dt className="azio-bar-chart__label">
                  <span className={hasName ? undefined : 'azio-visually-hidden'}>{item.label}</span>
                </dt>
                <dd className="azio-bar-chart__value">
                  <span className="azio-bar-chart__text">
                    {!hasName && (
                      <span aria-hidden="true" className="azio-bar-chart__name">
                        {item.label}:{' '}
                      </span>
                    )}
                    {item.valueText}
                  </span>
                </dd>
                <dd aria-hidden="true" className="azio-bar-chart__track">
                  {value > 0 && top > 0 && (
                    <span
                      className="azio-bar-chart__fill"
                      style={{ blockSize: `${(clamp(value, top) / top) * 100}%` }}
                    />
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </figure>
  );
}
