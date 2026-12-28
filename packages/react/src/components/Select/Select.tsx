'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/text-control.css';
import './Select.css';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'size' | 'multiple'> {
  /** Height, aligned with the Input and Button sizes. */
  size?: SelectSize;
  /** Invalid state. Inside a `Field`, prefer `invalid` on the Field. */
  invalid?: boolean;
  /**
   * Text while nothing is chosen (value `""`). If the field is required, it leaves the list; if it
   * is optional, it stays there, so the user can undo the choice. It does not replace the `Label`.
   */
  placeholder?: string;
}

/**
 * A choice of one value from a fixed list, with the native `<select>`: on a phone, it opens the
 * system picker. The options are `<option>` and `<optgroup>`. It needs an accessible name: use it
 * inside a `Field` with a `Label`, or pass `aria-label`.
 *
 * On a computer, the open list looks like the Menu where the browser allows it (recent Chrome, Edge
 * and Safari); in the others, it is the system one.
 *
 * With up to five options, prefer `RadioGroup`, which shows them all. For actions, use `Menu`.
 *
 * `className` and `style` go to the container, which sets the width; the rest, to the `<select>`.
 *
 * ```tsx
 * <Field required>
 *   <Label>State</Label>
 *   <Select name="state" placeholder="Select one">
 *     <option value="sc">Santa Catarina</option>
 *     <option value="sp">São Paulo</option>
 *   </Select>
 * </Field>
 * ```
 */
export function Select({
  size = 'md',
  placeholder,
  className,
  style,
  children,
  ...props
}: SelectProps) {
  const controlProps = useFieldControl(props);

  return (
    <span className={cx('azio-select', className)} style={style}>
      <select {...controlProps} className="azio-text-control azio-select__control" data-size={size}>
        {placeholder !== undefined && (
          <option value="" hidden={controlProps.required} data-placeholder="">
            {placeholder}
          </option>
        )}
        {children}
      </select>
    </span>
  );
}
