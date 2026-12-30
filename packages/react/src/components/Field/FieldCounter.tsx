'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { afterReset } from '../../utils/afterReset.js';
import { cx } from '../../utils/cx.js';
import { useRegister } from '../../utils/useRegister.js';
import { useFieldContext } from './FieldContext.js';
import '../../styles/visually-hidden.css';
import './Field.css';

/** Announcing every letter would talk over the typing. */
const PAUSE = 1000;
/** Part of the text that is left when it starts to be announced. */
const NEAR = 0.2;

export interface FieldCounterProps extends Omit<ComponentPropsWithRef<'p'>, 'children'> {
  /** How many characters fit. */
  max: number;
  /**
   * What a screen reader says, such as "12 characters left". Beyond the limit, the number is negative.
   */
  message: (left: number) => string;
}

/**
 * Counts the characters of the `Input` or `Textarea` of the `Field`: `12/200`. Screen readers read how many
 * are left along with the field, and again, after a pause, when the limit is near.
 *
 * It lets the text go beyond the limit, so that nothing that is pasted is lost, and the browser does not
 * send the form until it fits: say it with `<FieldError when="invalid">`. Do not use it with `maxLength`,
 * which cuts the text without a word.
 *
 * The browser does not tell when the code writes in the field, as `setValue` of react-hook-form does with
 * `register`: control the value, and the count follows it.
 *
 * ```tsx
 * <Field>
 *   <Label>Message</Label>
 *   <Textarea name="message" />
 *   <FieldCounter max={200} message={(left) => `${left} characters left`} />
 *   <FieldError when="invalid">Use up to 200 characters.</FieldError>
 * </Field>
 * ```
 */
export function FieldCounter({ max, message, className, ...props }: FieldCounterProps) {
  const field = useFieldContext();
  if (!field) throw new Error('FieldCounter must be inside a Field.');
  const { controlId, counterId, setHasCounter, watch } = field;
  useRegister(setHasCounter);

  const [count, setCount] = useState(0);
  const controlRef = useRef<HTMLInputElement>(null);
  const left = max - count;
  const text = message(left);
  const isOver = left < 0;

  // Before it shows, for a field that already has a text.
  useLayoutEffect(() => {
    const control = document.getElementById(controlId) as HTMLInputElement | null;
    if (!control) return;
    controlRef.current = control;
    let wasOver = false;
    const update = () => {
      const { length } = control.value;
      setCount(length);
      const isOver = length > max;
      // Right now: the `Field` checks it next. The text of the balloon comes after the render.
      if (isOver !== wasOver) control.setCustomValidity(isOver ? 'too long' : '');
      wasOver = isOver;
    };
    const stopWatching = watch(update);
    const stopResets = afterReset(control.form, update);
    update();
    return () => {
      stopWatching();
      stopResets();
      if (wasOver) control.setCustomValidity('');
    };
  }, [controlId, max, watch]);

  // For who has no `FieldError` and leaves it to the browser.
  useLayoutEffect(() => {
    if (isOver) controlRef.current?.setCustomValidity(text);
  }, [isOver, text]);

  const [announced, setAnnounced] = useState('');
  const isNear = left <= max * NEAR;
  useEffect(() => {
    const timer = setTimeout(() => {
      // Only for who is typing: on arriving at the field, it is already read along with it.
      const isTyping = document.activeElement === controlRef.current;
      setAnnounced(isNear && isTyping ? text : '');
    }, PAUSE);
    return () => clearTimeout(timer);
  }, [isNear, text]);

  return (
    <p {...props} className={cx('azio-field-counter', className)} data-over={isOver || undefined}>
      <span aria-hidden="true">
        {count}/{max}
      </span>
      <span hidden id={counterId}>
        {text}
      </span>
      <span role="status" className="azio-visually-hidden">
        {announced}
      </span>
    </p>
  );
}
