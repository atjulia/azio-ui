'use client';

import { createContext, useContext } from 'react';

export interface FieldContextValue {
  /**
   * `control`: `Field`, which owns a single control. `group`: `Fieldset`/`RadioGroup`, which owns
   * several. Label and controls only connect to `control`; description and error serve both.
   */
  kind: 'control' | 'group';
  /** `id` of the control (Input etc.), used by the `htmlFor` of the Label. */
  controlId: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  /** Ids the control should reference in `aria-describedby`, only of the elements present. */
  describedBy: string | undefined;
  setHasDescription: (present: boolean) => void;
  setHasError: (present: boolean) => void;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * Context of the nearest `Field`, or `null` outside a `Field`. Components that work on their own
 * (Label, Input) use it to connect to the Field when there is one.
 */
export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}
