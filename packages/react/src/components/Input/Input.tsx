'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/text-control.css';

/**
 * Text input types. Checkbox, radio, file, color and range will have their own components: their
 * behavior and accessibility are different.
 */
export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'month'
  | 'week';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size'> {
  type?: InputType;
  /** Height, aligned with the Button sizes so they fit on the same line. */
  size?: InputSize;
  /**
   * Invalid state. Inside a `Field`, prefer `invalid` on the Field: it also shows the
   * `FieldError`.
   */
  invalid?: boolean;
}

/**
 * A single-line text field. It needs an accessible name: use it inside a `Field` with a `Label`
 * (recommended), or pass `aria-label`/`aria-labelledby`.
 *
 * Inside a `Field`, it automatically gets `id`, `aria-describedby`, `aria-invalid`, `required` and
 * `disabled`. Explicit props win; `aria-describedby` is merged.
 */
export function Input({ type = 'text', size = 'md', className, ...props }: InputProps) {
  const controlProps = useFieldControl(props);

  return (
    <input
      {...controlProps}
      type={type}
      className={cx('azio-text-control azio-input', className)}
      data-size={size}
    />
  );
}
