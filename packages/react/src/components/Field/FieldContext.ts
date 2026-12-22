'use client';

import { createContext, useContext } from 'react';

export interface FieldContextValue {
  /**
   * `control`: `Field`, dono de um único controle. `group`: `Fieldset`/`RadioGroup`, dono de
   * vários. Label e controles só se ligam a `control`; descrição e erro servem aos dois.
   */
  kind: 'control' | 'group';
  /** `id` do controle (Input etc.), usado pelo `htmlFor` do Label. */
  controlId: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  /** Ids que o controle deve referenciar em `aria-describedby`, só dos elementos presentes. */
  describedBy: string | undefined;
  setHasDescription: (present: boolean) => void;
  setHasError: (present: boolean) => void;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * Contexto do `Field` mais próximo, ou `null` fora de um `Field`. Componentes que funcionam
 * sozinhos (Label, Input) usam isso para se ligar ao Field quando ele existe.
 */
export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}
