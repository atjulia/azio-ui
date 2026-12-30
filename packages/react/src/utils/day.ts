/**
 * A day is text, `YYYY-MM-DD`, as in `<input type="date">`. It has no time or time zone, so it never
 * turns into the day before, and `<` compares two of them.
 */

/** Years with four digits. The first one leaves out what is still being typed, such as `0026`. */
export const FIRST_DAY = '1000-01-01';
export const LAST_DAY = '9999-12-31';

// Always in UTC, where every day has 24 hours.
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const fromDate = (date: Date) => date.toISOString().split('T')[0]!;

/** Whether it is a day that exists: February 30 does not. */
export function isDay(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < FIRST_DAY) return false;
  const date = toDate(value);
  return !Number.isNaN(date.getTime()) && fromDate(date) === value;
}

/** The day it is for the person, in their time zone. */
export function getToday() {
  const now = new Date();
  return fromDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

export const startOfMonth = (day: string) => `${day.slice(0, 7)}-01`;

export function addDays(day: string, amount: number) {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return fromDate(date);
}

/** The same day in another month, or the last one: January 31 plus a month is the end of February. */
export function addMonths(day: string, amount: number) {
  const date = toDate(startOfMonth(day));
  date.setUTCMonth(date.getUTCMonth() + amount + 1, 0);
  date.setUTCDate(Math.min(date.getUTCDate(), Number(day.slice(8))));
  return fromDate(date);
}

/** From 0 (Sunday) to 6. */
export const weekday = (day: string) => toDate(day).getUTCDay();

type Part = 'day' | 'month' | 'year';

interface DayFormat {
  /** As it is typed: 29/12/2026. */
  short: (day: string) => string;
  /** Tuesday, December 29, 2026. */
  full: (day: string) => string;
  /** December 2026. */
  month: (day: string) => string;
  weekdayShort: (day: string) => string;
  weekdayLong: (day: string) => string;
  /** Order of the parts in `short`. */
  order: Part[];
  /** What is between them. */
  separators: string[];
  /** How to type it, with the letters of the language: dd/mm/yyyy, or dd/mm/aaaa in Portuguese. */
  pattern: string;
}

const sizeOf = (part: Part) => (part === 'year' ? 4 : 2);
const isPart = (type: string): type is Part =>
  type === 'day' || type === 'month' || type === 'year';

const formats = new Map<string, DayFormat>();

/** How the language writes days. Creating an `Intl` formatter is slow, so there is one for each. */
export function dayFormat(locale: string): DayFormat {
  const known = formats.get(locale);
  if (known) return known;

  const create = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, {
      ...options,
      // Some languages have another calendar or other digits, which would not match the value.
      calendar: 'gregory',
      numberingSystem: 'latn',
      timeZone: 'UTC',
    });
  const formatter = (options: Intl.DateTimeFormatOptions) => {
    const { format } = create(options);
    return (day: string) => format(toDate(day));
  };

  const short: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
  const parts = create(short).formatToParts(toDate(FIRST_DAY));
  const order = parts.map(({ type }) => type).filter(isPart);
  const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
  const letters = new Map(order.map((part) => [part, names.of(part)!]));
  // Where the names start with the same letter, as in Arabic, or are a single character, as in Japanese.
  const hasInitials =
    new Set([...letters.values()].map((name) => name[0])).size === 3 &&
    [...letters.values()].every((name) => name.length > 1);

  const weekdayShort = formatter({ weekday: 'short' });
  const created: DayFormat = {
    short: formatter(short),
    full: formatter({ dateStyle: 'full' }),
    month: formatter({ month: 'long', year: 'numeric' }),
    // Portuguese has a period in "seg.", which does not help in a column title.
    weekdayShort: (day) => weekdayShort(day).replace(/\.$/, ''),
    weekdayLong: formatter({ weekday: 'long' }),
    order,
    separators: parts
      .slice(parts.findIndex(({ type }) => isPart(type)))
      .filter(({ type }) => !isPart(type))
      .map(({ value }) => value),
    pattern: parts
      .map(({ type, value }) => {
        if (!isPart(type)) return value;
        const name = letters.get(type)!;
        return hasInitials ? name[0]!.repeat(sizeOf(type)) : name;
      })
      .join(''),
  };
  formats.set(locale, created);
  return created;
}

/**
 * The day in a text, in the order of the language: `29/12/2026`, `29-12-2026`, `29122026`. The value
 * itself also works, which is what browsers fill in for a birthday. `null` if it is not a day.
 *
 * The year needs four digits: with two, `29/12/20` would be a day on the way to `29/12/2026`.
 */
export function parseDay(text: string, locale: string): string | null {
  const value: string = text.trim();
  if (isDay(value)) return value;

  const { order } = dayFormat(locale);
  let parts = text.split(/\D+/).filter(Boolean);
  if (parts.length === 1 && parts[0]!.length === 8) {
    let rest = parts[0]!;
    parts = order.map((part) => {
      const digits = rest.slice(0, sizeOf(part));
      rest = rest.slice(sizeOf(part));
      return digits;
    });
  }
  if (parts.length !== 3) return null;

  const part = (name: Part) => parts[order.indexOf(name)]!.padStart(2, '0');
  const day = `${part('year')}-${part('month')}-${part('day')}`;
  return isDay(day) ? day : null;
}

/** Only what a date can have: digits and separators. */
export const withoutLetters = (text: string) => text.replace(/[^\p{Nd}\s./\-\u200e\u200f]/gu, '');

/**
 * What was typed so far, with the separators of the language where a part is full: `2912` turns into
 * `29/12`. What comes after the last part is left out.
 */
export function separateDay(text: string, locale: string): string {
  const { order, separators } = dayFormat(locale);
  let result = '';
  let part = 0;
  let digits = 0;
  for (const char of text) {
    if (!/\d/.test(char)) {
      if (digits > 0 && part < 2) {
        part += 1;
        digits = 0;
      }
    } else if (digits < sizeOf(order[part]!)) {
      digits += 1;
    } else if (part < 2) {
      result += separators[part]!;
      part += 1;
      digits = 1;
    } else {
      continue;
    }
    result += char;
  }
  return result;
}
