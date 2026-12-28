'use client';

import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/choice-control.css';
import './Checkbox.css';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size'> {
  /** Invalid state. Inside a `Field`, prefer `invalid` on the Field. */
  invalid?: boolean;
  /**
   * Mixed state, for a "select all" with a partial selection. It is only visual: the value
   * submitted with the form is still the one from `checked`.
   */
  indeterminate?: boolean;
}

/**
 * Turns an option on or off. Use it with a `Label` in a `Field orientation="horizontal"`, or pass
 * `aria-label`. For several related options, group them in a `Fieldset`.
 */
export function Checkbox({ indeterminate = false, className, ref, ...props }: CheckboxProps) {
  const controlProps = useFieldControl(props);
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);

  // `indeterminate` only exists as a DOM property, and the browser clears it on every click.
  // So it is reapplied on every render, with no dependency list.
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });

  return (
    <input
      {...controlProps}
      ref={inputRef}
      type="checkbox"
      className={cx('azio-choice azio-checkbox', className)}
    />
  );
}
