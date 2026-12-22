'use client';

import type { AriaAttributes } from 'react';
import { cx } from '../../utils/cx.js';
import { useFieldContext } from './FieldContext.js';

interface ControlProps extends Pick<AriaAttributes, 'aria-describedby' | 'aria-invalid'> {
  id?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
}

/**
 * Liga um controle ao `Field` mais próximo (ADR 0007). Recebe as props do controle e devolve
 * as que vão para o elemento nativo: props explícitas vencem o Field, e `aria-describedby` é
 * combinado. Fora de um `Field`, as props passam sem alteração.
 */
export function useFieldControl<Props extends ControlProps>({ invalid, ...props }: Props) {
  const context = useFieldContext();
  // Dentro de um grupo sem Field próprio, o id e a descrição são do grupo, não do controle.
  const field = context?.kind === 'control' ? context : null;

  return {
    ...props,
    id: props.id ?? field?.controlId,
    required: props.required ?? field?.required,
    disabled: props.disabled ?? field?.disabled,
    'aria-invalid': (invalid ?? field?.invalid) || props['aria-invalid'],
    'aria-describedby': cx(props['aria-describedby'], field?.describedBy) || undefined,
  };
}
