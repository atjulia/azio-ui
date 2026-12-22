'use client';

import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldContext } from '../Field/FieldContext.js';
import './Label.css';

export type LabelProps = ComponentPropsWithRef<'label'>;

/**
 * Rótulo de um controle de formulário. Dentro de um `Field`, associa-se ao controle
 * automaticamente e mostra o indicador de obrigatório; fora dele, use `htmlFor`.
 *
 * O indicador `*` é só visual (`aria-hidden`): o leitor de tela já anuncia "obrigatório"
 * a partir do atributo `required` do controle.
 */
export function Label({ className, children, htmlFor, ...props }: LabelProps) {
  const context = useFieldContext();
  // Um grupo é nomeado pelo Legend, não por um Label.
  const field = context?.kind === 'control' ? context : null;

  return (
    <label
      {...props}
      htmlFor={htmlFor ?? field?.controlId}
      className={cx('azio-label', className)}
      data-disabled={field?.disabled || undefined}
    >
      {children}
      {field?.required && (
        <span className="azio-label__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
