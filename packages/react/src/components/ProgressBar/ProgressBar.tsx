import { useId } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import '../../styles/visually-hidden.css';
import './ProgressBar.css';

export interface ProgressPart {
  /** Size of the part, in any unit. Its stretch of the bar is proportional. */
  total: number;
  done: number;
  color?: CategoryColor;
}

type Amount =
  | {
      value: number;
      /** What `value` is when complete. */
      max?: number;
      parts?: never;
    }
  | {
      /** One stretch for each part, instead of a single bar. */
      parts: readonly ProgressPart[];
      value?: never;
      max?: never;
    };

export type ProgressBarProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'color' | 'role'> &
  Amount & {
    /** What is progressing. */
    label: ReactNode;
    /** The value in words, such as "3 of 5 tasks". Always visible: the colors alone are not enough. */
    valueText: string;
    /** Leaves the label only for the screen reader, and the value beside the bar. */
    labelHidden?: boolean;
    /** Without it, uses the color of what surrounds it, such as `Card`, or the accent color. */
    color?: CategoryColor;
  };

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

/**
 * How much of something is done. To show the order of the steps, use `StepProgress`; for a wait with
 * no known end, `Spinner`.
 *
 * ```tsx
 * <ProgressBar label="Storage" value={3} max={10} valueText="3 of 10 GB" />
 * ```
 */
export function ProgressBar({
  value,
  max = 100,
  parts,
  label,
  valueText,
  labelHidden = false,
  color,
  className,
  ...props
}: ProgressBarProps) {
  const labelId = `azio-progress-${useId()}`;
  const stretches: readonly ProgressPart[] = parts ?? [{ total: max, done: value }];
  const total = stretches.reduce((sum, part) => sum + part.total, 0);
  const done = stretches.reduce((sum, part) => sum + clamp(part.done, part.total), 0);

  return (
    <div
      {...props}
      className={cx('azio-category azio-progress-bar', className)}
      data-color={color}
      data-label-hidden={labelHidden || undefined}
    >
      <span
        id={labelId}
        className={labelHidden ? 'azio-visually-hidden' : 'azio-progress-bar__label'}
      >
        {label}
      </span>
      <span aria-hidden="true" className="azio-progress-bar__value">
        {valueText}
      </span>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={valueText}
        className="azio-progress-bar__track"
      >
        {stretches.map((part, index) => (
          // Parts have no identity of their own: the position is what tells them apart.
          <span
            key={index}
            className="azio-category azio-progress-bar__part"
            data-color={part.color}
            style={{ flexGrow: part.total }}
          >
            <span
              className="azio-progress-bar__fill"
              style={{
                inlineSize: `${part.total > 0 ? (clamp(part.done, part.total) / part.total) * 100 : 0}%`,
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
