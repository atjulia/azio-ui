'use client';

import { useEffect } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useRegister } from '../../utils/useRegister.js';
import { FieldContext, useFieldContext } from './FieldContext.js';
import { useFieldState } from './useFieldState.js';
import type { Failure } from '../../utils/validity.js';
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
 * What the control asks for, such as `required`, `type="email"` or `minLength`, is checked by the
 * browser. Give each failure a `FieldError` with `when`, and it shows on leaving the field or on
 * submitting the form, and goes away when it is corrected. For other rules, use `invalid`.
 *
 * ```tsx
 * <Field required>
 *   <Label>Email</Label>
 *   <Input type="email" />
 *   <FieldDescription>Used to recover your password.</FieldDescription>
 *   <FieldError when="missing">Enter your email.</FieldError>
 *   <FieldError when="invalid">Enter an email such as ana@example.com.</FieldError>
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
  onInvalidCapture,
  onBlur,
  onChange,
  ...props
}: FieldProps) {
  const parent = useFieldContext();
  // The browser disables everything in a disabled group: nothing inside it can say otherwise.
  const isDisabled = (parent?.kind === 'group' && parent.disabled) || (disabled ?? false);
  const { context, events } = useFieldState({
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
        className={cx('azio-field', className)}
        data-orientation={orientation}
        data-invalid={context.invalid || undefined}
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

export interface FieldErrorProps extends ComponentPropsWithRef<'p'> {
  /**
   * Shows on its own when the browser refuses the value, instead of the balloon of the browser.
   * - `missing`: nothing in a required field.
   * - `invalid`: anything else, such as the format of an email, `minLength`, `max` or `pattern`.
   *
   * Without it, the message follows the `invalid` of the `Field`, which is up to the application.
   */
  when?: 'missing' | 'invalid';
}

/**
 * Error message of the field. Inside a `Field`, it only renders when there is an error, so it can
 * always stay in the JSX. Screen readers read it along with the control. Say how to fix it.
 *
 * In a `RadioGroup`, `when="missing"` is for no option chosen.
 */
export function FieldError({ when, ...props }: FieldErrorProps) {
  const field = useFieldContext();
  if (when) return <FieldFailure {...props} when={when} />;
  // With only a failure of the browser, its own message shows.
  if (field && (!field.invalid || field.failure || field.hasOwnError)) return null;
  return <FieldErrorMessage {...props} />;
}

function FieldFailure({ when, className, ...props }: FieldErrorProps & { when: Failure }) {
  const field = useFieldContext();
  const addMessage = field?.addMessage;
  useEffect(() => addMessage?.(when), [addMessage, when]);
  if (field?.failure !== when) return null;

  return (
    <p {...props} id={`${field.errorId}-${when}`} className={cx('azio-field-error', className)} />
  );
}

function FieldErrorMessage({ className, ...props }: FieldErrorProps) {
  const field = useFieldContext();
  useRegister(field?.setHasError);

  return (
    <p {...props} id={field?.errorId ?? props.id} className={cx('azio-field-error', className)} />
  );
}
