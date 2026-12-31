'use client';

import { useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { useCloseWhen } from '../../utils/useCloseWhen.js';
import { dayFormat, isDay, parseDay, separateDay, withoutLetters } from '../../utils/day.js';
import { useRegister } from '../../utils/useRegister.js';
import { afterClick, replaceBalloon } from '../../utils/validity.js';
import { warnWithoutDay } from '../../utils/warn.js';
import { Calendar } from '../Calendar/index.js';
import type { CalendarProps } from '../Calendar/index.js';
import { useFieldContext } from '../Field/FieldContext.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import { Input } from '../Input/index.js';
import type { InputProps } from '../Input/index.js';
import { InputGroup } from '../InputGroup/index.js';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/index.js';
import '../Field/Field.css';
import '../IconButton/IconButton.css';
import './DatePicker.css';

/**
 * Takes the letters out, and puts the separators in while typing at the end. In the middle of the text
 * they would move what the person is correcting. The caret stays where it was.
 */
function clean(input: HTMLInputElement, before: string, locale: string) {
  const { value } = input;
  const caret = input.selectionStart ?? value.length;
  let text = withoutLetters(value);
  // What is already a date, as the browser fills in, stays as it is until the end.
  if (caret === value.length && text.length > before.length && !parseDay(text, locale))
    text = separateDay(text, locale);
  if (text !== value) {
    const position =
      caret === value.length ? text.length : withoutLetters(value.slice(0, caret)).length;
    input.value = text;
    input.setSelectionRange(position, position);
  }
  return text;
}

/** While it shows, the `FieldError` of the application waits: one message at a time. */
function OwnError(props: { id: string; children: string }) {
  useRegister(useFieldContext()?.setHasOwnError);
  return <p {...props} className="azio-field-error azio-date-picker__text" />;
}

export interface DatePickerProps
  extends
    Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'>,
    Pick<
      CalendarProps,
      'min' | 'max' | 'isDateDisabled' | 'locale' | 'firstDayOfWeek' | 'previousLabel' | 'nextLabel'
    > {
  /** The date (controlled), as `YYYY-MM-DD`. Empty, `''`. Give back the `null` of `onValueChange`. */
  value?: string | null;
  /** Initial date (uncontrolled). */
  defaultValue?: string;
  /**
   * Called while typing and on choosing a day. It receives the date as `YYYY-MM-DD`, `''` when the
   * field is empty, or `null` when what was typed is not a date, or not yet.
   */
  onValueChange?: (value: string | null) => void;
  /** Name of the button that opens the calendar, such as "Choose a date". */
  openLabel: string;
  /** Shown and announced when what was typed is not a date, such as "Enter a valid date". */
  invalidMessage: string;
  /**
   * The same for a date outside `min` and `max`, or refused by `isDateDisabled`. It should say which
   * ones can be chosen. Without it, `invalidMessage` shows.
   */
  unavailableMessage?: string;
  /** Help text under the field, read along with it. */
  description?: ReactNode;
  /** The format of the language, such as `dd/mm/yyyy`, by default. */
  placeholder?: string;
}

/**
 * Field for a date, which can be typed or chosen in a calendar. It needs an accessible name: use it
 * inside a `Field` with a `Label`, or pass `aria-label`.
 *
 * It only takes digits, and puts the separators in. On leaving the field with something that is not a
 * date, or with one that cannot be chosen, it shows the message, and the browser does not send the form.
 * In a form with `noValidate`, check with `form.checkValidity()`, or refuse the `null` of `onValueChange`.
 * An empty field is only refused when `required`: say it with `<FieldError when="missing">`.
 *
 * In a form, `name` sends the date as `YYYY-MM-DD`, or the text as it was typed if it is not a date:
 * check it on the server too.
 *
 * `className` and `style` go to the container, which sets the width; the rest, to the `<input>`.
 *
 * ```tsx
 * <Field>
 *   <Label>Due date</Label>
 *   <DatePicker
 *     locale="en-US"
 *     value={date}
 *     onValueChange={setDate}
 *     openLabel="Choose a date"
 *     previousLabel="Previous month"
 *     nextLabel="Next month"
 *     invalidMessage="Enter a valid date."
 *   />
 * </Field>
 * ```
 */
export function DatePicker({
  value: controlled,
  defaultValue = '',
  onValueChange,
  openLabel,
  invalidMessage,
  unavailableMessage = invalidMessage,
  description,
  min,
  max,
  isDateDisabled,
  locale,
  firstDayOfWeek,
  previousLabel,
  nextLabel,
  name,
  className,
  style,
  ref,
  onBlur,
  onInvalid,
  ...props
}: DatePickerProps) {
  if (process.env.NODE_ENV !== 'production')
    warnWithoutDay('DatePicker', { value: controlled, defaultValue, min, max });

  const id = `azio-date-picker-${useId()}`;
  const { disabled } = useFieldControl({ disabled: props.disabled });
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useCloseWhen(disabled || props.readOnly, panelRef);
  useImperativeHandle(ref, () => inputRef.current!, []);

  const write = (day: string | null | undefined) =>
    isDay(day) ? dayFormat(locale).short(day) : '';
  const read = (text: string) => (text.trim() ? parseDay(text, locale) : '');

  const [internal, setInternal] = useState<string | null>(defaultValue);
  const value = controlled === undefined ? internal : controlled;
  const [text, setText] = useState(() => write(value));

  // The text follows a change that did not come from typing.
  const [last, setLast] = useState({ value, locale });
  if (value !== last.value || locale !== last.locale) {
    setLast({ value, locale });
    const typed = read(text);
    // Halfway through a date there is no value, whether the application keeps `null` or turns it into `''`.
    const isTyping = typed === null && !value && last.value !== null;
    if (locale !== last.locale || (value !== typed && !isTyping)) setText(write(value));
  }

  /** React keeps a change to the same text, and may apply it again after the text has followed `value`. */
  const edit = (next: string) => {
    if (next !== text) setText(next);
  };

  const change = (next: string | null) => {
    if (next === value) return;
    setInternal(next);
    onValueChange?.(next);
  };

  const messageFor = (text: string) => {
    const day = read(text);
    if (day === '') return undefined;
    if (day === null) return invalidMessage;
    const isOutside = (isDay(min) && day < min) || (isDay(max) && day > max);
    return isOutside || isDateDisabled?.(day) ? unavailableMessage : undefined;
  };
  const message = messageFor(text);
  const isWrong = message !== undefined;
  // Halfway through a date it is not an error yet: only on leaving the field or sending the form.
  const [isChecked, setIsChecked] = useState(false);
  const error = isChecked ? message : undefined;
  useEffect(() => {
    inputRef.current?.setCustomValidity(message ?? '');
  }, [message]);

  // `form.reset()`, and React after a form action, only know the inputs that hold their own value.
  const isControlled = controlled !== undefined;
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const reset = () => {
      setIsChecked(false);
      if (!isControlled) setInternal(defaultValue);
    };
    // With `noValidate`, there is no `invalid` event.
    const submit = () => setIsChecked(isWrong);
    form.addEventListener('reset', reset);
    form.addEventListener('submit', submit);
    return () => {
      form.removeEventListener('reset', reset);
      form.removeEventListener('submit', submit);
    };
  }, [isControlled, defaultValue, isWrong]);

  // A new calendar each time it opens, on the month of the date. It stays during the exit.
  const [openings, setOpenings] = useState(0);

  return (
    <div className={cx('azio-date-picker', className)} style={style}>
      <Popover>
        <InputGroup>
          <Input
            autoComplete="off"
            inputMode="numeric"
            placeholder={dayFormat(locale).pattern}
            {...props}
            ref={inputRef}
            invalid={props.invalid || (error ? true : undefined)}
            aria-describedby={cx(
              props['aria-describedby'],
              description != null && `${id}-description`,
              error && `${id}-error`,
            )}
            value={text}
            onChange={(event) => {
              const typed = clean(event.target, text, locale);
              edit(typed);
              change(read(typed));
              if (!messageFor(typed)) setIsChecked(false);
            }}
            onBlur={(event) => {
              onBlur?.(event);
              if (isDay(value)) edit(write(value));
              afterClick(() => setIsChecked(isWrong));
            }}
            // The browser refused to send the form.
            onInvalid={(event) => {
              onInvalid?.(event);
              // Empty and required: the message is up to the `Field`.
              if (!isWrong) return;
              setIsChecked(true);
              replaceBalloon(event);
            }}
          />
          <PopoverTrigger
            variant="ghost"
            size="sm"
            aria-label={openLabel}
            disabled={disabled || props.readOnly}
            className="azio-icon-button"
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="12" height="11" rx="2" />
              <path d="M2 6.5h12M5.25 1.5V4M10.75 1.5V4" />
            </svg>
          </PopoverTrigger>
        </InputGroup>
        {name && (
          <input
            type="hidden"
            name={name}
            form={props.form}
            disabled={disabled}
            value={isDay(value) ? value : text}
          />
        )}
        {description != null && (
          <p id={`${id}-description`} className="azio-field-description azio-date-picker__text">
            {description}
          </p>
        )}
        {/* Always there, for the message to be announced: the focus is already somewhere else. */}
        <div role="status">{error && <OwnError id={`${id}-error`}>{error}</OwnError>}</div>
        <PopoverContent
          ref={panelRef}
          align="end"
          // Before it shows, so that the position already takes the size of the calendar into account.
          onBeforeToggle={(event) => {
            if (event.newState === 'open') setOpenings((count) => count + 1);
          }}
          onToggle={(event) => {
            if (event.newState !== 'open') return;
            event.currentTarget.querySelector<HTMLElement>('td [tabindex="0"]')?.focus();
          }}
          className="azio-date-picker__panel"
        >
          {openings > 0 && (
            <Calendar
              key={openings}
              value={value}
              onValueChange={(day) => {
                edit(write(day));
                setIsChecked(false);
                change(day);
                panelRef.current?.hidePopover();
              }}
              min={min}
              max={max}
              isDateDisabled={isDateDisabled}
              locale={locale}
              firstDayOfWeek={firstDayOfWeek}
              previousLabel={previousLabel}
              nextLabel={nextLabel}
            />
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
