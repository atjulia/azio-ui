'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldContext } from '../Field/FieldContext.js';
import './Label.css';

export type LabelProps = ComponentPropsWithRef<'label'>;

/**
 * Label of a form control. Inside a `Field`, it associates with the control automatically and
 * shows the required indicator; outside it, use `htmlFor`.
 *
 * The `*` indicator is only visual (`aria-hidden`): screen readers already announce "required"
 * from the `required` attribute of the control.
 */
export function Label({ className, children, htmlFor, ...props }: LabelProps) {
  const context = useFieldContext();
  // A group is named by the Legend, not by a Label.
  const field = context?.kind === 'control' ? context : null;

  return (
    <label
      {...props}
      htmlFor={htmlFor ?? field?.controlId}
      className={cx('azio-label', className)}
      data-disabled={field?.disabled || undefined}
    >
      {children}
      {field?.required && (
        <span className="azio-label__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
