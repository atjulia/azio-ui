import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { clamp } from '../../utils/clamp.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './ProgressRing.css';

export interface ProgressRingProps extends Omit<ComponentPropsWithRef<'div'>, 'color' | 'role'> {
  /** What is progressing. Read by the screen reader. */
  label: string;
  /** The value in words, such as "60%". Read by the screen reader. */
  valueText: string;
  value: number;
  /** What `value` is when complete. */
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  /** Without it, uses the color of what surrounds it, such as `Card`, or the accent color. */
  color?: CategoryColor;
}

/**
 * Progress in a circle, for when it is the highlight or there is little width. What goes in the
 * middle is up to you, usually the value: without it, write the value next to the ring.
 *
 * ```tsx
 * <ProgressRing label="Website" value={3} max={5} valueText="60%">60%</ProgressRing>
 * ```
 */
export function ProgressRing({
  label,
  valueText,
  value,
  max: complete = 100,
  size = 'md',
  color,
  className,
  children,
  ...props
}: ProgressRingProps) {
  const max = clamp(complete, Infinity);
  const done = clamp(value, max);
  const percent = max > 0 ? (done / max) * 100 : 0;

  return (
    <div
      {...props}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={done}
      aria-valuetext={valueText}
      className={cx('azio-category azio-progress-ring', className)}
      data-color={color}
      data-size={size}
    >
      <svg aria-hidden="true" className="azio-progress-ring__circle" viewBox="0 0 36 36">
        <circle className="azio-progress-ring__track" cx="18" cy="18" r="16" />
        {/* A round cap would show even at zero. */}
        {percent > 0 && (
          <circle
            className="azio-progress-ring__fill"
            cx="18"
            cy="18"
            r="16"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - percent}
          />
        )}
      </svg>
      {children}
    </div>
  );
}
