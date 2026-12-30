'use client';

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent } from 'react';
import { Arrow } from '../../utils/Arrow.js';
import { cx } from '../../utils/cx.js';
import {
  FIRST_DAY,
  LAST_DAY,
  addDays,
  addMonths,
  dayFormat,
  getToday,
  isDay,
  startOfMonth,
  weekday,
} from '../../utils/day.js';
import { warnWithoutDay } from '../../utils/warn.js';
import { IconButton } from '../IconButton/index.js';
import '../../styles/visually-hidden.css';
import './Calendar.css';

export interface CalendarProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** Chosen day (controlled), as `YYYY-MM-DD`. Without a choice, `''` or `null`. */
  value?: string | null;
  /** Initially chosen day (uncontrolled). */
  defaultValue?: string;
  /** Receives the day that was chosen, as `YYYY-MM-DD`, even if it already was the value. */
  onValueChange?: (value: string) => void;
  /**
   * First and last day that can be chosen, as `YYYY-MM-DD`. Without a day, as in the empty field that
   * comes before it, there is no limit.
   */
  min?: string | null | undefined;
  max?: string | null | undefined;
  /** Days that cannot be chosen, besides the ones outside `min` and `max`: weekends, for example. */
  isDateDisabled?: ((day: string) => boolean) | undefined;
  /** Language of the months, weekdays and dates, such as `pt-BR`. Use the one of the page. */
  locale: string;
  /** First column, from 0 (Sunday, the default) to 6 (Saturday). Most of Europe uses 1 (Monday). */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Names of the buttons that change the month, such as "Previous month" and "Next month". */
  previousLabel: string;
  nextLabel: string;
}

const COLUMNS = [0, 1, 2, 3, 4, 5, 6];
/** Always six weeks: the height does not change from one month to another. */
const WEEKS = [0, 1, 2, 3, 4, 5];

const never = () => () => {};
/** The server does not know the time zone of the person, so today only appears in the browser. */
const useToday = () => useSyncExternalStore(never, getToday, () => null);

/**
 * A month in which one day is chosen, always visible. In a form, prefer the `DatePicker`, which also
 * lets people type.
 *
 * Arrows move by day and by week, Home and End within the week, Page Up and Page Down by month, or by
 * year with Shift.
 *
 * ```tsx
 * <Calendar locale="en-US" value={day} onValueChange={setDay} previousLabel="Previous month" nextLabel="Next month" />
 * ```
 */
export function Calendar({
  value: controlled,
  defaultValue = '',
  onValueChange,
  min: firstDay,
  max: lastDay,
  isDateDisabled,
  locale,
  firstDayOfWeek = 0,
  previousLabel,
  nextLabel,
  className,
  ...props
}: CalendarProps) {
  if (process.env.NODE_ENV !== 'production')
    warnWithoutDay('Calendar', { value: controlled, defaultValue, min: firstDay, max: lastDay });

  const titleId = `azio-calendar-${useId()}`;
  const min = isDay(firstDay) ? firstDay : FIRST_DAY;
  const max = isDay(lastDay) ? lastDay : LAST_DAY;
  const gridRef = useRef<HTMLTableElement>(null);
  const [internal, setInternal] = useState(defaultValue);
  const value = controlled === undefined ? internal : controlled;
  const selected = isDay(value) ? value : null;
  const today = useToday();
  const format = dayFormat(locale);

  /** Where the keyboard is. It also decides the month on screen. */
  const [visited, setVisited] = useState<string | null>(null);
  const [lastSelected, setLastSelected] = useState(selected);
  if (selected !== lastSelected) {
    // The application chose another day: go to it.
    setLastSelected(selected);
    setVisited(null);
  }

  const clamp = (day: string) => (day < min ? min : day > max ? max : day);
  const current = clamp(visited ?? selected ?? today ?? startOfMonth(getToday()));
  const month = startOfMonth(current);
  const start = addDays(month, -((weekday(month) - firstDayOfWeek + 7) % 7));

  /** React keeps a change to the same day, and may apply it again after it has followed `value`. */
  const visit = (day: string) => {
    if (day !== visited) setVisited(day);
  };

  const isUnavailable = (day: string) => day < min || day > max || !!isDateDisabled?.(day);

  const choose = (day: string) => {
    if (isUnavailable(day)) return;
    visit(day);
    setInternal(day);
    onValueChange?.(day);
  };

  /** The day only exists on screen after the render, when the month changes. */
  const shouldFocus = useRef(false);
  const focusCurrent = () => gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  useLayoutEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    focusCurrent();
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // With a modifier, the key belongs to the browser: Alt+← goes back a page.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // A click also gives focus to a day that cannot be chosen: go on from there.
    const from = (event.target as HTMLElement).dataset['day'] ?? current;
    const column = (weekday(from) - firstDayOfWeek + 7) % 7;
    const forward = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
    const targets: Record<string, string> = {
      ArrowLeft: addDays(from, -forward),
      ArrowRight: addDays(from, forward),
      ArrowUp: addDays(from, -7),
      ArrowDown: addDays(from, 7),
      Home: addDays(from, -column),
      End: addDays(from, 6 - column),
      PageUp: addMonths(from, event.shiftKey ? -12 : -1),
      PageDown: addMonths(from, event.shiftKey ? 12 : 1),
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    const next = clamp(target);
    // Without a render, the focus would only move in the next one, whatever it was about.
    if (next === current) return focusCurrent();
    shouldFocus.current = true;
    visit(next);
  };

  const renderMonthButton = (to: 'previous' | 'next') => {
    const amount = to === 'next' ? 1 : -1;
    // Not `disabled`: the focus would be lost on reaching the last month.
    const blocked = to === 'next' ? addMonths(month, 1) > max : month <= min;
    return (
      <IconButton
        size="sm"
        label={to === 'next' ? nextLabel : previousLabel}
        aria-disabled={blocked || undefined}
        onClick={() => {
          if (!blocked) visit(clamp(addMonths(current, amount)));
        }}
        className="azio-calendar__button"
      >
        <Arrow to={to} />
      </IconButton>
    );
  };

  return (
    <div {...props} className={cx('azio-calendar', className)}>
      <div className="azio-calendar__header">
        {renderMonthButton('previous')}
        {/* Announced when the buttons change the month. */}
        <div id={titleId} aria-live="polite" className="azio-calendar__title">
          {format.month(month)}
        </div>
        {renderMonthButton('next')}
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
        className="azio-calendar__grid"
      >
        <thead>
          <tr>
            {COLUMNS.map((column) => {
              const day = addDays(start, column);
              return (
                <th key={column} scope="col" className="azio-calendar__weekday">
                  <span aria-hidden="true">{format.weekdayShort(day)}</span>
                  <span className="azio-visually-hidden">{format.weekdayLong(day)}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {WEEKS.map((week) => (
            <tr key={addDays(start, week * 7)}>
              {COLUMNS.map((column) => {
                const day = addDays(start, week * 7 + column);
                const isSelected = day === selected;
                return (
                  <td key={day} role="gridcell" aria-selected={isSelected}>
                    <button
                      type="button"
                      data-day={day}
                      // One stop for the Tab key; the arrows do the rest.
                      tabIndex={day === current ? 0 : -1}
                      aria-label={format.full(day)}
                      aria-current={day === today ? 'date' : undefined}
                      aria-pressed={isSelected || undefined}
                      aria-disabled={isUnavailable(day) || undefined}
                      data-outside={startOfMonth(day) !== month || undefined}
                      onClick={() => choose(day)}
                      className="azio-calendar__day"
                    >
                      {Number(day.slice(-2))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
