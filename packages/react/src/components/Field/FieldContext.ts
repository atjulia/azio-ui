'use client';

import { createContext, useContext } from 'react';
import type { Failure } from '../../utils/validity.js';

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
  counterId: string;
  invalid: boolean;
  /** What the browser refused, when there is a `FieldError` for it. */
  failure: Failure | null;
  required: boolean;
  disabled: boolean;
  /** Ids the control should reference in `aria-describedby`, only of the elements present. */
  describedBy: string | undefined;
  setHasDescription: (present: boolean) => void;
  setHasError: (present: boolean) => void;
  setHasCounter: (present: boolean) => void;
  /** The control shows a message of its own, such as the one of `DatePicker`. */
  hasOwnError: boolean;
  setHasOwnError: (present: boolean) => void;
  /** Says that there is a message for a failure. Returns how to undo it. */
  addMessage: (failure: Failure) => () => void;
  /** For the controls whose value changes without an event of the browser. */
  recheck: () => void;
  /** Calls it whenever the value may have changed. Returns how to stop. */
  watch: (callback: () => void) => () => void;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * Context of the nearest `Field`, or `null` outside a `Field`. Components that work on their own
 * (Label, Input) use it to connect to the Field when there is one.
 */
export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}
