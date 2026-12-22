'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import '../../styles/text-control.css';
import './Textarea.css';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  /** Estado inválido. Dentro de um `Field`, prefira `invalid` no Field. */
  invalid?: boolean;
}

/**
 * Campo de texto de várias linhas. Precisa de um nome acessível: use dentro de um `Field` com
 * `Label`, ou passe `aria-label`. A altura inicial vem de `rows`; a pessoa pode aumentá-la.
 */
export function Textarea({ rows = 3, className, ...props }: TextareaProps) {
  const controlProps = useFieldControl(props);

  return (
    <textarea
      {...controlProps}
      rows={rows}
      className={cx('azio-text-control azio-textarea', className)}
    />
  );
}
