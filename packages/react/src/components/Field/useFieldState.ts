'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { afterClick, failureOf, replaceBalloon } from '../../utils/validity.js';
import type { Failure } from '../../utils/validity.js';
import type { FieldContextValue } from './FieldContext.js';

interface FieldStateOptions extends Pick<
  FieldContextValue,
  'kind' | 'invalid' | 'required' | 'disabled'
> {
  id: string | undefined;
}

/** Ids, description/error registration and validation, shared by `Field` and `Fieldset`. */
export function useFieldState({ kind, id, invalid, required, disabled }: FieldStateOptions) {
  const generatedId = useId();
  const controlId = id ?? `azio-field-${generatedId}`;
  const [hasDescription, setHasDescription] = useState(false);
  const [hasError, setHasError] = useState(false);
  /** The failures that have a `FieldError`. The others are left to the browser. */
  const [messages, setMessages] = useState<readonly Failure[]>([]);
  const [failed, setFailed] = useState<{ control: HTMLInputElement; failure: Failure } | null>(
    null,
  );
  const failure = failed && messages.includes(failed.failure) ? failed.failure : null;

  const addMessage = useCallback((failure: Failure) => {
    setMessages((messages) => [...messages, failure]);
    return () => setMessages((messages) => messages.filter((other) => other !== failure));
  }, []);

  // Another failure only shows on leaving the field: in the middle of typing, everything is incomplete.
  const recheck = useCallback(
    () =>
      setFailed((failed) =>
        failed && failureOf(failed.control) !== failed.failure ? null : failed,
      ),
    [],
  );

  /** Whether this field has a message for what is wrong, which then shows. */
  const check = (event: SyntheticEvent, failures: readonly Failure[]) => {
    const control = event.target as HTMLInputElement;
    // The options of a `RadioGroup` have their own `Field`, but the failure belongs to the group.
    const isRadio = control.type === 'radio';
    if (kind === 'group' ? !isRadio : isRadio || control.id !== controlId) return false;
    const failure = failureOf(control);
    if (!failure || !failures.includes(failure)) return false;
    setFailed({ control, failure });
    return true;
  };

  const form = failed?.control.form;
  useEffect(() => {
    if (!form) return;
    const reset = () => setFailed(null);
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [form]);

  // From React, and not from the browser: rendering before the `onChange` of a controlled field would undo
  // what was typed.
  const events = {
    /** On submit, or on `checkValidity()`. It does not bubble: `onInvalidCapture`. */
    onInvalid: (event: SyntheticEvent) => {
      if (check(event, messages)) replaceBalloon(event);
    },
    /** Only going through an empty field is not a mistake yet. */
    onBlur: (event: SyntheticEvent) => {
      if (messages.includes('invalid')) afterClick(() => check(event, ['invalid']));
    },
    onChange: recheck,
  };

  const context = useMemo<FieldContextValue>(() => {
    const descriptionId = `${controlId}-description`;
    const errorId = `${controlId}-error`;
    const ids = [
      hasDescription && descriptionId,
      hasError && errorId,
      failure && `${errorId}-${failure}`,
    ].filter(Boolean);
    return {
      kind,
      controlId,
      descriptionId,
      errorId,
      invalid: invalid || failure !== null,
      failure,
      required,
      disabled,
      describedBy: ids.length > 0 ? ids.join(' ') : undefined,
      setHasDescription,
      setHasError,
      addMessage,
      recheck,
    };
  }, [
    kind,
    controlId,
    invalid,
    failure,
    required,
    disabled,
    hasDescription,
    hasError,
    addMessage,
    recheck,
  ]);

  return { context, events };
}
