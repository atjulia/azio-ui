import type { ComponentPropsWithRef, CSSProperties } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import type { ChartItem } from '../../utils/chart.js';
import { toAmount } from '../../utils/clamp.js';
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
   * In the order of the screen. Use short names, which stay on one line: what does not fit is cut. With
   * more than 12 bars, only some of the names show. The whole name shows with the pointer over its bar.
   */
  data: readonly BarChartItem[];
  /** The top of the chart, such as a goal. By default, the largest value, which can also go past it. */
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
  const values = data.map(({ value }) => toAmount(value));
  // Two values past the goal still have to look different.
  const top = Math.max(toAmount(max), ...values);
  // With many bars, only some of the names fit.
  const step = Math.ceil(data.length / MAX_NAMES);

  return (
    <figure
      {...props}
      aria-label={label}
      className={cx('azio-category azio-chart azio-bar-chart', className)}
      data-color={color}
      data-values={hideValues ? 'hidden' : undefined}
    >
      {data.length > 0 && (
        <dl
          className="azio-bar-chart__bars"
          style={{ '--_count': data.length, '--_step': step } as CSSProperties}
        >
          {data.map((item, index) => {
            const value = values[index]!;
            const hasName = index % step === 0;
            return (
              <div
                key={index}
                className="azio-bar-chart__column"
                style={{ '--_index': index } as CSSProperties}
              >
                <dt className="azio-bar-chart__label">
                  <span className={hasName ? 'azio-bar-chart__label-text' : 'azio-visually-hidden'}>
                    {item.label}
                  </span>
                </dt>
                <dd className="azio-bar-chart__value">
                  <span className="azio-bar-chart__text">
                    <span className="azio-bar-chart__tip">
                      <span aria-hidden="true" className="azio-bar-chart__name">
                        {item.label}:{' '}
                      </span>
                      {item.valueText}
                    </span>
                  </span>
                </dd>
                <dd aria-hidden="true" className="azio-bar-chart__track">
                  {value > 0 && (
                    <span
                      className="azio-bar-chart__fill"
                      style={{ blockSize: `${(value / top) * 100}%` }}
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
