'use client';

import { useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import './FilterChip.css';

export interface FilterChipProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'aria-pressed'
> {
  /** Whether the filter is on (controlled). */
  pressed?: boolean;
  /** Initial state, when `pressed` is not controlled. */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** How many items the filter has. Read after the text. */
  count?: ReactNode;
}

/**
 * Turns a filter on and off, right away. Several can be on at the same time: for a single choice, use
 * `RadioGroup variant="chip"`. Put them in an element with `role="group"` and a name.
 *
 * ```tsx
 * <FilterChip pressed={late} onPressedChange={setLate} count={4}>Overdue</FilterChip>
 * ```
 */
export function FilterChip({
  pressed: controlled,
  defaultPressed = false,
  onPressedChange,
  count,
  onClick,
  className,
  children,
  ...props
}: FilterChipProps) {
  const [internal, setInternal] = useState(defaultPressed);
  const pressed = controlled ?? internal;

  return (
    <button
      {...props}
      type="button"
      aria-pressed={pressed}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setInternal(!pressed);
        onPressedChange?.(!pressed);
      }}
      className={cx('azio-filter-chip', className)}
    >
      <svg
        aria-hidden="true"
        className="azio-filter-chip__check"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 7.5l3 3 6-7" />
      </svg>
      {children}{' '}
      {count !== undefined && count !== null && (
        <span className="azio-filter-chip__count">{count}</span>
      )}
    </button>
  );
}
