'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/text-control.css';
import './Select.css';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'size' | 'multiple'> {
  /** Altura, alinhada aos tamanhos do Input e do Button. */
  size?: SelectSize;
  /** Estado inválido. Dentro de um `Field`, prefira `invalid` no Field. */
  invalid?: boolean;
  /**
   * Texto enquanto nada foi escolhido (valor `""`). Se o campo é obrigatório, sai da lista; se é
   * opcional, continua nela, para a pessoa poder desfazer a escolha. Não substitui o `Label`.
   */
  placeholder?: string;
}

/**
 * Escolha de um valor em uma lista fechada, com o `<select>` nativo: no celular, abre o seletor do
 * sistema. As opções são `<option>` e `<optgroup>`. Precisa de um nome acessível: use dentro de um
 * `Field` com `Label`, ou passe `aria-label`.
 *
 * No computador, a lista aberta tem o visual do Menu onde o navegador permite (Chrome, Edge e Safari
 * recentes); nos demais, é a do sistema.
 *
 * Com até cinco opções, prefira `RadioGroup`, que mostra todas. Para ações, use `Menu`.
 *
 * `className` e `style` vão para o contêiner, que define a largura; o resto, para o `<select>`.
 *
 * ```tsx
 * <Field required>
 *   <Label>Estado</Label>
 *   <Select name="estado" placeholder="Selecione">
 *     <option value="sc">Santa Catarina</option>
 *     <option value="sp">São Paulo</option>
 *   </Select>
 * </Field>
 * ```
 */
export function Select({
  size = 'md',
  placeholder,
  className,
  style,
  children,
  ...props
}: SelectProps) {
  const controlProps = useFieldControl(props);

  return (
    <span className={cx('azio-select', className)} style={style}>
      <select {...controlProps} className="azio-text-control azio-select__control" data-size={size}>
        {placeholder !== undefined && (
          <option value="" hidden={controlProps.required} data-placeholder="">
            {placeholder}
          </option>
        )}
        {children}
      </select>
    </span>
  );
}
