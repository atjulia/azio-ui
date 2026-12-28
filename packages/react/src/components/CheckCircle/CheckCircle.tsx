'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './CheckCircle.css';

export interface CheckCircleProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'aria-label' | 'disabled'
> {
  /** Name what gets done: "Complete Send the contract". There is no visible text. */
  label: string;
  /**
   * It cannot be completed yet. It can still be reached, unlike with `disabled`: say why in a
   * `Tooltip` or next to it.
   */
  blocked?: boolean;
}

/**
 * Marks something as done. It is a checkbox: empty while open, so as not to look done. In a form, to
 * choose options, use `Checkbox`.
 *
 * ```tsx
 * <CheckCircle label="Complete Send the contract" checked={done} onChange={toggle} />
 * ```
 */
export function CheckCircle({
  label,
  blocked = false,
  onClick,
  onChange,
  className,
  ...props
}: CheckCircleProps) {
  return (
    <input
      {...props}
      type="checkbox"
      aria-label={label}
      aria-disabled={blocked || undefined}
      onClick={(event) => {
        if (blocked) event.preventDefault();
        else onClick?.(event);
      }}
      // React calls it even when the click is prevented.
      onChange={(event) => {
        if (!blocked) onChange?.(event);
      }}
      className={cx('azio-check-circle', className)}
    />
  );
}
