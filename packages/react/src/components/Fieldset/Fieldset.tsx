'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { FieldContext, useFieldContext } from '../Field/FieldContext.js';
import { useFieldState } from '../Field/useFieldState.js';
import './Fieldset.css';

export interface FieldsetProps extends ComponentPropsWithRef<'fieldset'> {
  /** Marca o grupo como inválido e mostra o `FieldError` do grupo. */
  invalid?: boolean;
}

/**
 * Agrupa controles relacionados sob um nome comum (`Legend`), que o leitor de tela anuncia ao
 * entrar no grupo. `FieldDescription` e `FieldError` diretamente dentro dele descrevem o grupo
 * inteiro. `disabled` desabilita todos os controles.
 *
 * Para escolher uma única opção, use `RadioGroup`.
 *
 * ```tsx
 * <Fieldset>
 *   <Legend>Notificações</Legend>
 *   <Field orientation="horizontal">
 *     <Checkbox name="email" />
 *     <Label>E-mail</Label>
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

/** Base interna do `Fieldset` e do `RadioGroup`. `required` só tem semântica no segundo. */
export function FieldsetRoot({
  id,
  invalid = false,
  required = false,
  disabled = false,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: FieldsetRootProps) {
  const context = useFieldState({ kind: 'group', id, invalid, required, disabled });

  return (
    <FieldContext value={context}>
      <fieldset
        {...props}
        id={id}
        disabled={disabled}
        aria-describedby={cx(ariaDescribedBy, context.describedBy) || undefined}
        className={cx('azio-fieldset', className)}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      />
    </FieldContext>
  );
}

export type LegendProps = ComponentPropsWithRef<'legend'>;

/** Nome do grupo. Precisa ser o primeiro filho direto do `Fieldset` ou do `RadioGroup`. */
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
