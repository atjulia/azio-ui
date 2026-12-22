'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/text-control.css';
import './Input.css';

/**
 * Tipos de entrada de texto. Checkbox, radio, arquivo, cor e faixa terão componentes próprios:
 * comportamento e acessibilidade deles são diferentes.
 */
export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'month'
  | 'week';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size'> {
  type?: InputType;
  /** Altura, alinhada aos tamanhos do Button para compor na mesma linha. */
  size?: InputSize;
  /**
   * Estado inválido. Dentro de um `Field`, prefira `invalid` no Field: ele também mostra
   * o `FieldError`.
   */
  invalid?: boolean;
}

/**
 * Campo de texto de uma linha. Precisa de um nome acessível: use dentro de um `Field` com
 * `Label` (recomendado), ou passe `aria-label`/`aria-labelledby`.
 *
 * Dentro de um `Field`, recebe automaticamente `id`, `aria-describedby`, `aria-invalid`,
 * `required` e `disabled`. Props explícitas têm precedência; `aria-describedby` é combinado.
 */
export function Input({ type = 'text', size = 'md', className, ...props }: InputProps) {
  const controlProps = useFieldControl(props);

  return (
    <input
      {...controlProps}
      type={type}
      className={cx('azio-text-control azio-input', className)}
      data-size={size}
    />
  );
}
