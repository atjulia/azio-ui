'use client';

import { useEffect, useRef, useImperativeHandle } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { afterReset } from '../../utils/afterReset.js';
import { cx } from '../../utils/cx.js';
import { controlOf, requireChoice } from '../../utils/validity.js';
import { warn } from '../../utils/warn.js';
import { FieldContext, useFieldContext } from '../Field/FieldContext.js';
import { useFieldState } from '../Field/useFieldState.js';
import './Fieldset.css';

export interface FieldsetProps extends ComponentPropsWithRef<'fieldset'> {
  /** Marks the group as invalid and shows the `FieldError` of the group. */
  invalid?: boolean;
  /**
   * For a group of `Checkbox`: requires choosing at least one. The `Legend` shows the indicator, and a
   * `FieldError when="missing"`, the message, which is needed. Screen readers do not announce it: say it
   * in the `Legend` or in a `FieldDescription` too. To require each one, use `required` on its `Field`.
   */
  required?: boolean;
}

/**
 * Groups related controls under a common name (`Legend`), which screen readers announce on
 * entering the group. `FieldDescription` and `FieldError` directly inside it describe the whole
 * group. `disabled` disables all the controls.
 *
 * With `required`, at least one `Checkbox` has to be chosen. To choose a single option, use `RadioGroup`.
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

/** Internal base of `Fieldset` and `RadioGroup`. */
export function FieldsetRoot({
  id,
  invalid = false,
  required = false,
  disabled = false,
  className,
  onInvalidCapture,
  onBlur,
  onChange,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: FieldsetProps) {
  const parent = useFieldContext();
  const isDisabled = disabled || (parent?.kind === 'group' && parent.disabled);
  const { context, events, messages } = useFieldState({
    kind: 'group',
    id,
    invalid,
    required,
    disabled: isDisabled,
  });
  // The application may have changed the choice.
  const { recheck, watch } = context;
  useEffect(() => recheck());

  const groupRef = useRef<HTMLFieldSetElement>(null);
  useImperativeHandle(ref, () => {
    const group = groupRef.current!;
    // The browser does nothing with it in a group. Form libraries call it to go to the first error.
    group.focus = (options) => controlOf(group)?.focus(options);
    return group;
  }, []);
  // The browser knows that an option is missing in a radio group, but not in a group of checkboxes.
  const isChoice = required && props.role !== 'radiogroup';
  const hasMessage = messages.includes('missing');
  useEffect(() => {
    if (!isChoice) return;
    const group = groupRef.current!;
    const update = () => requireChoice(group, hasMessage);
    const stopWatching = watch(update);
    const stopResets = afterReset(group.form, update);
    update();
    return () => {
      stopWatching();
      stopResets();
      requireChoice(group, false);
    };
  }, [isChoice, hasMessage, watch]);
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' || !isChoice || hasMessage) return;
    // The message only says that it is there after the first render.
    const timer = setTimeout(() => {
      // Up to the application.
      if (groupRef.current?.form?.noValidate) return;
      warn('Fieldset with `required` needs a FieldError when="missing", or nothing is required.');
    });
    return () => clearTimeout(timer);
  }, [isChoice, hasMessage]);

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
        ref={groupRef}
        id={id}
        disabled={isDisabled}
        // Not valid in a common group.
        {...(props.role === 'radiogroup' && { 'aria-invalid': context.invalid || undefined })}
        aria-describedby={cx(ariaDescribedBy, context.describedBy) || undefined}
        className={cx('azio-fieldset', className)}
        data-required={required || undefined}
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
