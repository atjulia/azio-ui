'use client';

import { useLayoutEffect } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { FieldContext, useFieldContext } from './FieldContext.js';
import { useFieldState } from './useFieldState.js';
import './Field.css';

export interface FieldProps extends ComponentPropsWithRef<'div'> {
  /**
   * `id` do controle do campo. Opcional: sem ele, um id é gerado. Passe o id aqui, e não no
   * Input, para que o Label continue associado.
   */
  id?: string;
  /** Marca o campo como inválido: o controle recebe `aria-invalid` e o `FieldError` aparece. */
  invalid?: boolean;
  /** Campo obrigatório: o controle recebe `required` e o Label mostra o indicador. */
  required?: boolean;
  /** Desabilita o controle. Dentro de um grupo (`Fieldset`, `RadioGroup`), herda o do grupo. */
  disabled?: boolean;
  /**
   * `vertical` para campos de texto; `horizontal` para controles com o rótulo ao lado
   * (Checkbox, Radio). A descrição e o erro ficam alinhados ao rótulo.
   */
  orientation?: 'vertical' | 'horizontal';
}

/**
 * Agrupa um controle de formulário com seu rótulo, descrição e mensagem de erro, e faz as
 * ligações de acessibilidade (`htmlFor`, `aria-describedby`, `aria-invalid`, `required`)
 * automaticamente.
 *
 * ```tsx
 * <Field invalid={!!error} required>
 *   <Label>E-mail</Label>
 *   <Input type="email" />
 *   <FieldDescription>Usado para recuperar a senha.</FieldDescription>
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

/** Registra no Field a presença de um elemento descritivo enquanto ele está montado. */
function useRegister(register: ((present: boolean) => void) | undefined) {
  useLayoutEffect(() => {
    if (!register) return;
    register(true);
    return () => register(false);
  }, [register]);
}

export type FieldDescriptionProps = ComponentPropsWithRef<'p'>;

/** Texto de apoio do campo, lido pelo leitor de tela junto com o controle. */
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
 * Mensagem de erro do campo. Dentro de um `Field`, só é renderizada quando o campo está
 * `invalid` — pode ficar sempre no JSX. É lida pelo leitor de tela junto com o controle.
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
