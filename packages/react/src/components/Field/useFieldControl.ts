'use client';

import { useEffect } from 'react';
import type { AriaAttributes } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldContext } from './FieldContext.js';

interface ControlProps extends Pick<AriaAttributes, 'aria-describedby' | 'aria-invalid'> {
  id?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
}

/**
 * Connects a control to the nearest `Field` (ADR 0007). Takes the props of the control and returns
 * the ones for the native element: explicit props win over the Field, and `aria-describedby` is
 * merged. Outside a `Field`, the props pass through unchanged.
 */
export function useFieldControl<Props extends ControlProps>({ invalid, ...props }: Props) {
  const context = useFieldContext();
  // In a group without its own Field, the id and description belong to the group, not the control.
  const field = context?.kind === 'control' ? context : null;
  const isGroupDisabled = context?.kind === 'group' && context.disabled;

  // The application, or a component such as `Combobox`, may have changed the value.
  const recheck = field?.recheck;
  useEffect(() => recheck?.());

  return {
    ...props,
    id: props.id ?? field?.controlId,
    required: props.required ?? field?.required,
    disabled: isGroupDisabled || (props.disabled ?? field?.disabled),
    'aria-invalid': (invalid ?? field?.invalid) || props['aria-invalid'],
    'aria-describedby': cx(props['aria-describedby'], field?.describedBy) || undefined,
  };
}
