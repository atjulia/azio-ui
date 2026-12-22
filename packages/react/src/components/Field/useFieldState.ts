'use client';

import { useId, useMemo, useState } from 'react';
import type { FieldContextValue } from './FieldContext.js';

interface FieldStateOptions extends Pick<
  FieldContextValue,
  'kind' | 'invalid' | 'required' | 'disabled'
> {
  id: string | undefined;
}

/** Ids e registro de descrição/erro, comuns ao `Field` e ao `Fieldset`. */
export function useFieldState({
  kind,
  id,
  invalid,
  required,
  disabled,
}: FieldStateOptions): FieldContextValue {
  const generatedId = useId();
  const controlId = id ?? `azio-field-${generatedId}`;
  const [hasDescription, setHasDescription] = useState(false);
  const [hasError, setHasError] = useState(false);

  return useMemo(() => {
    const descriptionId = `${controlId}-description`;
    const errorId = `${controlId}-error`;
    const ids = [hasDescription && descriptionId, hasError && errorId].filter(Boolean);
    return {
      kind,
      controlId,
      descriptionId,
      errorId,
      invalid,
      required,
      disabled,
      describedBy: ids.length > 0 ? ids.join(' ') : undefined,
      setHasDescription,
      setHasError,
    };
  }, [kind, controlId, invalid, required, disabled, hasDescription, hasError]);
}
