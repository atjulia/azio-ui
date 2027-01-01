'use client';

import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../../utils/cx.js';
import { numberFormat, withoutSymbols } from '../../utils/number.js';
import { afterClick } from '../../utils/validity.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import type { InputProps } from '../Input/index.js';
import '../../styles/text-control.css';
import './NumberInput.css';

export interface NumberInputProps extends Omit<
  InputProps,
  | 'type'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'min'
  | 'max'
  | 'step'
  | 'minLength'
  | 'maxLength'
  | 'pattern'
> {
  /** The number (controlled). Empty, `null`. */
  value?: number | null;
  /** Initial number (uncontrolled). */
  defaultValue?: number | null;
  /**
   * Called while typing, even with a number outside `min` and `max`. It receives `null` when the field is
   * empty or when what was typed is not a number.
   */
  onValueChange?: (value: number | null) => void;
  /** Language of the separators, such as `pt-BR`. Use the one of the page. */
  locale: string;
  /** Digits after the decimal separator. By default none, or the ones of the `currency`. */
  decimals?: number;
  /** Code of the currency, such as `BRL`. Its symbol shows in the field. */
  currency?: string;
  /** Unit that shows in the field, such as `percent`, `kilogram` or `day`: any that `Intl` knows. */
  unit?: string;
  /** 0 by default. For the field to take negative numbers, pass one. */
  min?: number;
  max?: number;
}

const isNumber = (value: number | null | undefined): value is number => Number.isFinite(value);

/** What the browser itself says, in its language, about a number that it would refuse. */
function balloonFor(value: number | null, min: number, max: number | undefined) {
  const input = document.createElement('input');
  if (value === null) {
    input.pattern = '0';
    input.value = '1';
  } else {
    input.type = 'number';
    input.step = 'any';
    input.min = String(min);
    input.max = String(max ?? '');
    input.value = String(value);
  }
  // jsdom has no messages.
  return input.validationMessage || 'invalid';
}

/**
 * Field for a quantity, an amount of money or a percentage, written as people do in the language. It
 * needs an accessible name: use it inside a `Field` with a `Label`, or pass `aria-label`. For a code, such
 * as a document or a phone number, use `Input` with `inputMode="numeric"`.
 *
 * It only takes digits and separators, and organizes the number on leaving the field: `1234,5` turns into
 * `1.234,50`. The browser does not send the form with something that is not a number, or outside `min` and
 * `max`: say it with `<FieldError when="invalid">`.
 *
 * In a form, `name` sends the number as `1234.5`, in any language, or the text as it was typed if it is
 * not a number: check it on the server too.
 *
 * `className` and `style` go to the container, which sets the width; the rest, to the `<input>`.
 *
 * ```tsx
 * <Field required>
 *   <Label>Price</Label>
 *   <NumberInput name="price" locale="pt-BR" currency="BRL" max={5000} />
 *   <FieldError when="missing">Enter the price.</FieldError>
 *   <FieldError when="invalid">Enter up to R$ 5.000,00.</FieldError>
 * </Field>
 * ```
 */
export function NumberInput({
  value: controlled,
  defaultValue = null,
  onValueChange,
  locale,
  decimals,
  currency,
  unit,
  min = 0,
  max,
  size = 'md',
  name,
  className,
  style,
  ref,
  onFocus,
  onBlur,
  ...props
}: NumberInputProps) {
  const symbolId = `azio-number-input-${useId()}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const control = useFieldControl({ ...props, ref: inputRef });
  useImperativeHandle(ref, () => inputRef.current!, []);

  const format = numberFormat(locale, { decimals, currency, unit });
  const { symbol } = format;

  const [internal, setInternal] = useState(defaultValue);
  const given = controlled === undefined ? internal : controlled;
  const value = isNumber(given) ? given : null;
  // While it is being edited, and after that if it is not a number.
  const [draft, setDraft] = useState<string | null>(null);
  const typed = draft === null ? value : format.parse(draft);
  const isWrong = draft !== null && draft !== '' && typed === null;

  // The text follows a change that did not come from typing.
  const [last, setLast] = useState({ value, locale });
  if (value !== last.value || locale !== last.locale) {
    setLast({ value, locale });
    if (value !== typed || locale !== last.locale) setDraft(null);
  }

  /** React keeps a change to the same text, and may apply it again after the text has followed `value`. */
  const edit = (next: string) => {
    if (next !== draft) setDraft(next);
  };

  const change = (next: number | null) => {
    if (next === value) return;
    setInternal(next);
    onValueChange?.(next);
  };

  const isOutside = value !== null && (value < min || (max !== undefined && value > max));
  // Before the `Field` checks it, which is in an effect.
  useLayoutEffect(() => {
    inputRef.current!.setCustomValidity(
      isWrong || isOutside ? balloonFor(isWrong ? null : value, min, max) : '',
    );
  }, [isWrong, isOutside, value, min, max]);

  // `form.reset()`, and React after a form action, only know the inputs that hold their own value.
  const isControlled = controlled !== undefined;
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const reset = () => {
      setDraft(null);
      if (!isControlled) setInternal(defaultValue);
    };
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [isControlled, defaultValue]);

  const marks = symbol && (
    <span
      aria-hidden="true"
      // Tells the tools that check contrast that it is part of a disabled field.
      aria-disabled={control.disabled || undefined}
      // Node and the browser may write it in different ways: for the yen, `￥` and, in Safari, `¥`.
      suppressHydrationWarning
      className="azio-number-input__symbol"
    >
      {symbol.text}
    </span>
  );

  return (
    // For the pointer: the symbol is also the field.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={cx('azio-text-control azio-text-box azio-number-input', className)}
      style={style}
      data-size={size}
      onMouseDown={(event) => {
        if (event.target === inputRef.current) return;
        event.preventDefault();
        inputRef.current?.focus();
      }}
    >
      {!symbol?.isAfter && marks}
      <input
        autoComplete="off"
        // The numeric keyboard of the iPhone has no minus sign.
        inputMode={min < 0 ? undefined : format.decimals > 0 ? 'decimal' : 'numeric'}
        {...control}
        type="text"
        aria-describedby={cx(symbol && symbolId, control['aria-describedby']) || undefined}
        className="azio-text-box__input"
        value={draft ?? (value === null ? '' : format.full(value))}
        onFocus={(event) => {
          onFocus?.(event);
          if (props.readOnly || value === null || draft !== null) return;
          const input = event.currentTarget;
          const isPressed = document.documentElement.matches(':active');
          // The text only changes after the click has found its place in it.
          afterClick(() => {
            if (document.activeElement !== input) return;
            const { value: text, selectionStart, selectionEnd } = input;
            const positionOf = (index: number | null) =>
              format.ungroup(text.slice(0, index ?? 0)).length;
            input.value = format.ungroup(text);
            // With the keyboard, typing replaces it, as in any field.
            if (isPressed)
              input.setSelectionRange(positionOf(selectionStart), positionOf(selectionEnd));
            else input.select();
            edit(input.value);
          });
        }}
        onChange={(event) => {
          const input = event.target;
          const clean = (text: string) => withoutSymbols(text, min < 0);
          const text = clean(input.value);
          if (text !== input.value) {
            const caret = clean(input.value.slice(0, input.selectionStart ?? undefined)).length;
            input.value = text;
            input.setSelectionRange(caret, caret);
          }
          edit(text);
          change(text === '' ? null : format.parse(text));
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!isWrong) setDraft(null);
        }}
      />
      {symbol?.isAfter && marks}
      {symbol && (
        <span hidden id={symbolId}>
          {symbol.name}
        </span>
      )}
      {name && (
        <input
          type="hidden"
          name={name}
          form={props.form}
          disabled={control.disabled}
          value={isWrong ? draft : value === null ? '' : format.raw(value)}
        />
      )}
    </div>
  );
}
