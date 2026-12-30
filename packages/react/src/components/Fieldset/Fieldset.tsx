'use client';

import { useEffect } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { FieldContext, useFieldContext } from '../Field/FieldContext.js';
import { useFieldState } from '../Field/useFieldState.js';
import './Fieldset.css';

export interface FieldsetProps extends ComponentPropsWithRef<'fieldset'> {
  /** Marks the group as invalid and shows the `FieldError` of the group. */
  invalid?: boolean;
}

/**
 * Groups related controls under a common name (`Legend`), which screen readers announce on
 * entering the group. `FieldDescription` and `FieldError` directly inside it describe the whole
 * group. `disabled` disables all the controls.
 *
 * To choose a single option, use `RadioGroup`.
 *
 * ```tsx
 * <Fieldset>
 *   <Legend>Notifications</Legend>
 *   <Field orientation="horizontal">
 *     <Checkbox name="email" />
 *     <Label>Email</Label>
 *   </Field>
 * </Fieldset>
 * ```
 */
export function Fieldset(props: FieldsetProps) {
  return <FieldsetRoot {...props} />;
}

export interface FieldsetRootProps extends FieldsetProps {
  required?: boolean;
}

/** Internal base of `Fieldset` and `RadioGroup`. `required` only has semantics in the latter. */
export function FieldsetRoot({
  id,
  invalid = false,
  required = false,
  disabled = false,
  className,
  onInvalidCapture,
  onBlur,
  onChange,
  'aria-describedby': ariaDescribedBy,
  ...props
}: FieldsetRootProps) {
  const parent = useFieldContext();
  const isDisabled = disabled || (parent?.kind === 'group' && parent.disabled);
  const { context, events } = useFieldState({
    kind: 'group',
    id,
    invalid,
    required,
    disabled: isDisabled,
  });
  // The application may have changed the choice.
  const { recheck } = context;
  useEffect(() => recheck());

  return (
    <FieldContext value={context}>
      <fieldset
        {...props}
        onInvalidCapture={(event) => {
          onInvalidCapture?.(event);
          events.onInvalid(event);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          events.onBlur(event);
        }}
        onChange={(event) => {
          onChange?.(event);
          events.onChange();
        }}
        id={id}
        disabled={isDisabled}
        // Not valid in a common group.
        {...(props.role === 'radiogroup' && { 'aria-invalid': context.invalid || undefined })}
        aria-describedby={cx(ariaDescribedBy, context.describedBy) || undefined}
        className={cx('azio-fieldset', className)}
        data-invalid={context.invalid || undefined}
        data-disabled={isDisabled || undefined}
      />
    </FieldContext>
  );
}

export type LegendProps = ComponentPropsWithRef<'legend'>;

/** Name of the group. It must be the first direct child of the `Fieldset` or `RadioGroup`. */
export function Legend({ className, children, ...props }: LegendProps) {
  const group = useFieldContext();

  return (
    <legend
      {...props}
      className={cx('azio-legend', className)}
      data-disabled={group?.disabled || undefined}
    >
      {children}
      {group?.required && (
        <span className="azio-legend__required" aria-hidden="true">
          *
        </span>
      )}
    </legend>
  );
}
