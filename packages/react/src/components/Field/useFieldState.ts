'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { afterClick, failureOf, groupOf, replaceBalloon } from '../../utils/validity.js';
import type { Failure } from '../../utils/validity.js';
import { useFieldContext } from './FieldContext.js';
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
  const [hasCounter, setHasCounter] = useState(false);
  const [hasOwnError, setHasOwnError] = useState(false);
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

  const watchersRef = useRef(new Set<() => void>());
  const watch = useCallback((callback: () => void) => {
    const watchers = watchersRef.current;
    watchers.add(callback);
    return () => watchers.delete(callback);
  }, []);

  // A choice also changes the group that it is in.
  const recheckParent = useFieldContext()?.recheck;
  // Another failure only shows on leaving the field: in the middle of typing, everything is incomplete.
  const recheck = useCallback(() => {
    watchersRef.current.forEach((callback) => callback());
    setFailed((failed) => (failed && failureOf(failed.control) !== failed.failure ? null : failed));
    recheckParent?.();
  }, [recheckParent]);

  /** Whether this field has a message for what is wrong, which then shows. */
  const check = (target: EventTarget, element: EventTarget, failures: readonly Failure[]) => {
    const control = target as HTMLInputElement;
    // The options of a group have their own `Field`, but the failure belongs to the group.
    const group = groupOf(control);
    if (kind === 'group' ? group !== element : group || control.id !== controlId) return false;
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
      if (check(event.target, event.currentTarget, messages)) replaceBalloon(event);
    },
    /** Only going through an empty field is not a mistake yet. */
    onBlur: ({ target, currentTarget }: SyntheticEvent) => {
      if (messages.includes('invalid')) afterClick(() => check(target, currentTarget, ['invalid']));
    },
    onChange: recheck,
  };

  const context = useMemo<FieldContextValue>(() => {
    const descriptionId = `${controlId}-description`;
    const errorId = `${controlId}-error`;
    const counterId = `${controlId}-counter`;
    const ids = [
      hasDescription && descriptionId,
      hasCounter && counterId,
      hasError && errorId,
      failure && `${errorId}-${failure}`,
    ].filter(Boolean);
    return {
      kind,
      controlId,
      descriptionId,
      errorId,
      counterId,
      invalid: invalid || failure !== null,
      failure,
      required,
      disabled,
      describedBy: ids.length > 0 ? ids.join(' ') : undefined,
      setHasDescription,
      setHasError,
      setHasCounter,
      hasOwnError,
      setHasOwnError,
      addMessage,
      recheck,
      watch,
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
    hasCounter,
    hasOwnError,
    addMessage,
    recheck,
    watch,
  ]);

  return { context, events, messages };
}
