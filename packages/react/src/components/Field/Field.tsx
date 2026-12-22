'use client';

import { useId, useLayoutEffect, useMemo, useState } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { FieldContext, useFieldContext } from './FieldContext.js';
import type { FieldContextValue } from './FieldContext.js';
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
  disabled?: boolean;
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
  disabled = false,
  className,
  ...props
}: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? `azio-field-${generatedId}`;
  const [hasDescription, setHasDescription] = useState(false);
  const [hasError, setHasError] = useState(false);

  const context = useMemo<FieldContextValue>(() => {
    const descriptionId = `${controlId}-description`;
    const errorId = `${controlId}-error`;
    const ids = [hasDescription && descriptionId, hasError && errorId].filter(Boolean);
    return {
      controlId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      describedBy: ids.length > 0 ? ids.join(' ') : undefined,
      setHasDescription,
      setHasError,
    };
  }, [controlId, invalid, required, disabled, hasDescription, hasError]);

  return (
    <FieldContext value={context}>
      <div
        {...props}
        className={cx('azio-field', className)}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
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
