'use client';

import { createContext, useContext, useId, useMemo } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import { FieldsetRoot } from '../Fieldset/Fieldset.js';
import type { FieldsetProps } from '../Fieldset/Fieldset.js';
import '../../styles/choice-control.css';
import './RadioGroup.css';

interface RadioGroupContextValue {
  name: string;
  required: boolean;
  value: string | null | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export type RadioGroupVariant = 'list' | 'card' | 'chip' | 'segmented';

export interface RadioGroupProps extends Omit<FieldsetProps, 'name' | 'role' | 'defaultValue'> {
  /** Name in the form submit. Optional: without it, a unique name is generated. */
  name?: string;
  /** Selected value (controlled). Use `null` for no option selected. */
  value?: string | null;
  /** Initial value (uncontrolled). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * How the options look. The behavior is the same in all of them.
   * - `list`: one per line, for most forms.
   * - `card`: bordered, for options with a description.
   * - `chip`: short options that wrap.
   * - `segmented`: 2 to 4 short options side by side, such as a view switch.
   */
  variant?: RadioGroupVariant;
  /**
   * Requires choosing an option. The `Legend` shows the indicator, and a `FieldError when="missing"`,
   * the message.
   */
  required?: boolean;
}

/**
 * A choice of a single option among several. The arrows change the option and Tab enters and leaves
 * the group, as in native radios.
 *
 * ```tsx
 * <RadioGroup name="plan" defaultValue="monthly">
 *   <Legend>Plan</Legend>
 *   <Field orientation="horizontal">
 *     <Radio value="monthly" />
 *     <Label>Monthly</Label>
 *   </Field>
 * </RadioGroup>
 * ```
 */
export function RadioGroup({
  name,
  value,
  defaultValue,
  onValueChange,
  required = false,
  invalid = false,
  variant = 'list',
  onKeyDown,
  onPointerDown,
  ...props
}: RadioGroupProps) {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const context = useMemo(
    () => ({ name: groupName, required, value, defaultValue, onValueChange }),
    [groupName, required, value, defaultValue, onValueChange],
  );

  return (
    <RadioGroupContext value={context}>
      <FieldsetRoot
        {...props}
        role="radiogroup"
        data-variant={variant}
        // In Safari, a radio reached with the arrow keys does not match `:focus-visible`.
        onKeyDown={(event) => {
          event.currentTarget.dataset['keyboard'] = '';
          onKeyDown?.(event);
        }}
        onPointerDown={(event) => {
          delete event.currentTarget.dataset['keyboard'];
          onPointerDown?.(event);
        }}
        required={required}
        invalid={invalid}
        aria-required={required || undefined}
      />
    </RadioGroupContext>
  );
}

export interface RadioProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'required' | 'readOnly'
> {
  value: string;
  /** Does not exist in the browser, where it would do nothing. Use `disabled`, or show the value as text. */
  readOnly?: never;
}

/** An option of the `RadioGroup`. Name, selection and `required` come from the group. */
export function Radio({ value, className, onChange, ...props }: RadioProps) {
  const group = useContext(RadioGroupContext);
  if (!group) throw new Error('Radio must be inside a RadioGroup.');

  const controlProps = useFieldControl(props);
  // The state lives in the DOM when uncontrolled: that way the form reset works.
  const selection =
    group.value === undefined
      ? { defaultChecked: group.defaultValue === value }
      : { checked: group.value === value };

  return (
    <input
      {...controlProps}
      {...selection}
      type="radio"
      name={group.name}
      value={value}
      required={group.required}
      // `aria-invalid` is not valid on role="radio"; the group gets it instead.
      aria-invalid={undefined}
      onChange={(event) => {
        onChange?.(event);
        group.onValueChange?.(value);
      }}
      className={cx('azio-choice azio-radio', className)}
    />
  );
}
