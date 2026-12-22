'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/choice-control.css';
import './Switch.css';

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'role'
> {
  /** Estado inválido. Dentro de um `Field`, prefira `invalid` no Field. */
  invalid?: boolean;
}

/**
 * Liga ou desliga uma configuração com efeito imediato. Se a escolha só vale depois de enviar
 * o formulário, use `Checkbox`.
 *
 * Use com `Label` em um `Field orientation="horizontal"`, ou passe `aria-label`. O rótulo não
 * deve mudar com o estado: o leitor de tela já anuncia "ativado" ou "desativado".
 */
export function Switch({ className, ...props }: SwitchProps) {
  const controlProps = useFieldControl(props);

  return (
    <input
      {...controlProps}
      type="checkbox"
      role="switch"
      className={cx('azio-choice azio-switch', className)}
    />
  );
}
