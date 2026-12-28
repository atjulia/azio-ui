'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useRegister } from '../../utils/useRegister.js';
import { FieldContext, useFieldContext } from './FieldContext.js';
import { useFieldState } from './useFieldState.js';
import './Field.css';

export interface FieldProps extends ComponentPropsWithRef<'div'> {
  /**
   * `id` of the control in the field. Optional: without it, an id is generated. Pass the id here,
   * not on the Input, so the Label stays associated.
   */
  id?: string;
  /** Marks the field as invalid: the control gets `aria-invalid` and the `FieldError` appears. */
  invalid?: boolean;
  /** Required field: the control gets `required` and the Label shows the indicator. */
  required?: boolean;
  /** Disables the control. Inside a group (`Fieldset`, `RadioGroup`), it follows the group. */
  disabled?: boolean;
  /**
   * `vertical` for text fields; `horizontal` for controls with the label beside them
   * (Checkbox, Radio). The description and the error align with the label.
   */
  orientation?: 'vertical' | 'horizontal';
}

/**
 * Groups a form control with its label, description and error message, and wires up the
 * accessibility attributes (`htmlFor`, `aria-describedby`, `aria-invalid`, `required`)
 * automatically.
 *
 * ```tsx
 * <Field invalid={!!error} required>
 *   <Label>Email</Label>
 *   <Input type="email" />
 *   <FieldDescription>Used to recover your password.</FieldDescription>
 *   <FieldError>{error}</FieldError>
 * </Field>
 * ```
 */
export function Field({
  id,
  invalid = false,
  required = false,
  disabled,
  orientation = 'vertical',
  className,
  ...props
}: FieldProps) {
  const parent = useFieldContext();
  const inheritedDisabled = parent?.kind === 'group' && parent.disabled;
  const isDisabled = disabled ?? inheritedDisabled;
  const context = useFieldState({
    kind: 'control',
    id,
    invalid,
    required,
    disabled: isDisabled,
  });

  return (
    <FieldContext value={context}>
      <div
        {...props}
        className={cx('azio-field', className)}
        data-orientation={orientation}
        data-invalid={invalid || undefined}
        data-disabled={isDisabled || undefined}
      />
    </FieldContext>
  );
}

export type FieldDescriptionProps = ComponentPropsWithRef<'p'>;

/** Help text of the field, read by screen readers along with the control. */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  const field = useFieldContext();
  useRegister(field?.setHasDescription);

  return (
    <p
      {...props}
      id={field?.descriptionId ?? props.id}
      className={cx('azio-field-description', className)}
    />
  );
}

export type FieldErrorProps = ComponentPropsWithRef<'p'>;

/**
 * Error message of the field. Inside a `Field`, it only renders when the field is `invalid`, so it
 * can always stay in the JSX. Screen readers read it along with the control.
 */
export function FieldError(props: FieldErrorProps) {
  const field = useFieldContext();
  if (field && !field.invalid) return null;
  return <FieldErrorMessage {...props} />;
}

function FieldErrorMessage({ className, ...props }: FieldErrorProps) {
  const field = useFieldContext();
  useRegister(field?.setHasError);

  return (
    <p {...props} id={field?.errorId ?? props.id} className={cx('azio-field-error', className)} />
  );
}
