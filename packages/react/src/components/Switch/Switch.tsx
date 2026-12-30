'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/choice-control.css';
import './Switch.css';

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'role' | 'readOnly'
> {
  /** Invalid state. Inside a `Field`, prefer `invalid` on the Field. */
  invalid?: boolean;
  /** Does not exist in the browser, where it would do nothing. Use `disabled`, or show the value as text. */
  readOnly?: never;
}

/**
 * Turns a setting on or off with immediate effect. If the choice only applies after submitting the
 * form, use `Checkbox`.
 *
 * Use it with a `Label` in a `Field orientation="horizontal"`, or pass `aria-label`. The label
 * should not change with the state: screen readers already announce "on" or "off".
 */
export function Switch({ className, ...props }: SwitchProps) {
  const controlProps = useFieldControl(props);

  return (
    <input
      {...controlProps}
      type="checkbox"
      role="switch"
      className={cx('azio-choice azio-switch', className)}
    />
  );
}
