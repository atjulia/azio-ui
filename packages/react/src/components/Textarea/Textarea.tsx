'use client';

import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/text-control.css';
import './Textarea.css';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  /** Inside a `Field`, prefer `invalid` on the Field. */
  invalid?: boolean;
}

/**
 * A text field with several lines. It needs an accessible name: use it inside a `Field` with a
 * `Label`, or pass `aria-label`. It starts at `rows` and grows with the text. To limit it, set
 * `max-block-size`. Browsers without `field-sizing` keep the initial height and scroll.
 */
export function Textarea({ rows = 3, className, style, ...props }: TextareaProps) {
  const controlProps = useFieldControl(props);

  return (
    <textarea
      {...controlProps}
      rows={rows}
      className={cx('azio-text-control azio-textarea', className)}
      style={{ '--_rows': rows, ...style } as CSSProperties}
    />
  );
}
