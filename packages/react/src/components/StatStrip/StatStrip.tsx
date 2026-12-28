import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import './StatStrip.css';

export type StatStripProps = ComponentPropsWithRef<'div'>;

/**
 * Two to four numbers that sum up a page, side by side. With little width, they go two by two.
 *
 * ```tsx
 * <StatStrip>
 *   <Stat label="Tasks" description="4 this week">12</Stat>
 *   <Stat label="Deadline">Mar 12</Stat>
 * </StatStrip>
 * ```
 */
export function StatStrip({ className, children, ...props }: StatStripProps) {
  return (
    <div {...props} className={cx('azio-stat-strip', className)}>
      <dl className="azio-stat-strip__list">{children}</dl>
    </div>
  );
}

export interface StatProps extends ComponentPropsWithRef<'div'> {
  label: ReactNode;
  /** The value. */
  children: ReactNode;
  /** Context for the value: a comparison, a period, a `Badge`. */
  description?: ReactNode;
  /** Icon before the label. Decorative. */
  icon?: ReactNode;
}

/** One of the numbers of a `StatStrip`. */
export function Stat({ label, description, icon, className, children, ...props }: StatProps) {
  return (
    <div {...props} className={cx('azio-stat', className)}>
      <dt className="azio-stat__label">
        {icon && (
          <span aria-hidden="true" className="azio-stat__icon">
            {icon}
          </span>
        )}
        {label}
      </dt>
      <dd className="azio-stat__value">{children}</dd>
      {description && <dd className="azio-stat__description">{description}</dd>}
    </div>
  );
}
