'use client';

import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { dayFormat, isDay, parseDay } from '../../utils/day.js';
import { Calendar } from '../Calendar/index.js';
import type { CalendarProps } from '../Calendar/index.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import { Input } from '../Input/index.js';
import type { InputProps } from '../Input/index.js';
import { InputGroup } from '../InputGroup/index.js';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/index.js';
import '../IconButton/IconButton.css';
import './DatePicker.css';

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
}

/**
 * Field for a date, which can be typed or chosen in a calendar. It needs an accessible name: use it
 * inside a `Field` with a `Label`, or pass `aria-label`. Say the format in a `FieldDescription`.
 *
 * What is typed is not corrected or blocked: on submit, check for `null` and for the limits, and
 * explain in the `FieldError`. In a form, `name` sends the date as `YYYY-MM-DD`, or the text as it
 * was typed if it is not a date.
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
 *   />
 *   <FieldDescription>Month, day and year, such as 12/29/2026.</FieldDescription>
 * </Field>
 * ```
 */
export function DatePicker({
  value: controlled,
  defaultValue = '',
  onValueChange,
  openLabel,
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
  ...props
}: DatePickerProps) {
  const { disabled } = useFieldControl({ disabled: props.disabled });
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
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

  const change = (next: string | null) => {
    if (next === value) return;
    setInternal(next);
    onValueChange?.(next);
  };

  // `form.reset()`, and React after a form action, only know the inputs that hold their own value.
  const isControlled = controlled !== undefined;
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || isControlled) return;
    const reset = () => setInternal(defaultValue);
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [isControlled, defaultValue]);

  // A new calendar each time it opens, on the month of the date. It stays during the exit.
  const [openings, setOpenings] = useState(0);

  return (
    <Popover>
      <InputGroup className={className} style={style}>
        <Input
          autoComplete="off"
          inputMode="numeric"
          {...props}
          ref={inputRef}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            change(read(event.target.value));
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (isDay(value)) setText(write(value));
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
              setText(write(day));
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
  );
}
