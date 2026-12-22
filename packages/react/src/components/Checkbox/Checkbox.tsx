'use client';

import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/choice-control.css';
import './Checkbox.css';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size'> {
  /** Estado inválido. Dentro de um `Field`, prefira `invalid` no Field. */
  invalid?: boolean;
  /**
   * Estado misto, para um "selecionar todos" com seleção parcial. É só apresentação: o valor
   * enviado no formulário continua sendo o de `checked`.
   */
  indeterminate?: boolean;
}

/**
 * Liga ou desliga uma opção. Use com `Label` em um `Field orientation="horizontal"`, ou passe
 * `aria-label`. Para várias opções relacionadas, agrupe em um `Fieldset`.
 */
export function Checkbox({ indeterminate = false, className, ref, ...props }: CheckboxProps) {
  const controlProps = useFieldControl(props);
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);

  // `indeterminate` só existe como propriedade do DOM, e o navegador a limpa a cada clique.
  // Por isso é reaplicada em toda renderização, sem lista de dependências.
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });

  return (
    <input
      {...controlProps}
      ref={inputRef}
      type="checkbox"
      className={cx('azio-choice azio-checkbox', className)}
    />
  );
}
