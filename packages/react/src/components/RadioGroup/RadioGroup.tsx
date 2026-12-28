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
  /** Nome no envio do formulário. Opcional: sem ele, um nome único é gerado. */
  name?: string;
  /** Valor selecionado (controlado). Use `null` para nenhuma opção selecionada. */
  value?: string | null;
  /** Valor inicial (não controlado). */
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
  /** Exige a escolha de uma opção. O `Legend` mostra o indicador. */
  required?: boolean;
}

/**
 * Escolha de uma única opção entre várias. As setas mudam a opção e o Tab entra e sai do grupo,
 * como nos radios nativos.
 *
 * ```tsx
 * <RadioGroup name="plano" defaultValue="mensal">
 *   <Legend>Plano</Legend>
 *   <Field orientation="horizontal">
 *     <Radio value="mensal" />
 *     <Label>Mensal</Label>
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
        aria-invalid={invalid || undefined}
      />
    </RadioGroupContext>
  );
}

export interface RadioProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'required'
> {
  value: string;
}

/** Uma opção do `RadioGroup`. Nome, seleção e obrigatoriedade vêm do grupo. */
export function Radio({ value, className, onChange, ...props }: RadioProps) {
  const group = useContext(RadioGroupContext);
  if (!group) throw new Error('Radio precisa estar dentro de um RadioGroup.');

  const controlProps = useFieldControl(props);
  // O estado fica no DOM quando não controlado: assim o reset do formulário funciona.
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
      // `aria-invalid` não é válido em role="radio"; quem o recebe é o grupo.
      aria-invalid={undefined}
      onChange={(event) => {
        onChange?.(event);
        group.onValueChange?.(value);
      }}
      className={cx('azio-choice azio-radio', className)}
    />
  );
}
