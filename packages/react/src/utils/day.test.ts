import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addDays,
  addMonths,
  dayFormat,
  getToday,
  isDay,
  parseDay,
  separateDay,
  weekday,
  withoutLetters,
} from './day.js';

afterEach(() => {
  vi.useRealTimers();
});

describe('days', () => {
  it('only accepts days that exist', () => {
    expect(['2026-12-29', '2028-02-29', '1000-01-01', '9999-12-31'].every(isDay)).toBe(true);
    const invalid = ['', null, undefined, '2026-02-29', '2026-13-01', '2026-1-1', '0026-01-01'];
    expect(invalid.some(isDay)).toBe(false);
    expect(isDay('2026-12-29T00:00:00Z')).toBe(false);
  });

  it('adds days and months, across years and short months', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28');
    expect(addMonths('2028-02-29', -12)).toBe('2027-02-28');
    expect(weekday('2026-12-27')).toBe(0);
  });

  it('today is the day of the person, not the one in UTC', () => {
    vi.useFakeTimers();
    // Late at night and early in the morning: in one of them, UTC is on another day, whatever the zone.
    for (const hour of [0, 23]) {
      vi.setSystemTime(new Date(2026, 11, 29, hour, 30));
      expect(getToday()).toBe('2026-12-29');
    }
  });
});

describe('dayFormat', () => {
  it('writes as the language does', () => {
    const { short, full, month, weekdayShort, weekdayLong } = dayFormat('pt-BR');
    expect(short('2026-03-09')).toBe('09/03/2026');
    expect(full('2026-03-09')).toBe('segunda-feira, 9 de março de 2026');
    expect(month('2026-03-09')).toBe('março de 2026');
    expect(weekdayShort('2026-03-09')).toBe('seg');
    expect(weekdayLong('2026-03-09')).toBe('segunda-feira');
    expect(dayFormat('en-US').short('2026-03-09')).toBe('03/09/2026');
  });

  it('keeps the calendar and the digits of the value in every language', () => {
    for (const locale of ['th-TH', 'fa-IR', 'ar-SA', 'ar-EG'])
      expect(dayFormat(locale).short('2026-03-09')).toMatch(/2026/);
  });
});

describe('pattern', () => {
  it.each([
    ['pt-BR', 'dd/mm/aaaa'],
    ['en-US', 'mm/dd/yyyy'],
    ['es-ES', 'dd/mm/aaaa'],
    ['fr-FR', 'jj/mm/aaaa'],
    ['de-DE', 'TT.MM.JJJJ'],
    ['sv-SE', 'åååå-mm-dd'],
    ['ja-JP', '年/月/日'],
  ])('%s: %s', (locale, expected) => {
    expect(dayFormat(locale).pattern).toBe(expected);
  });

  it('has a different text for each part in any language', () => {
    for (const locale of 'ar-EG he-IL ko-KR bg-BG hu-HU th-TH fi-FI ru-RU zh-CN'.split(' ')) {
      const parts = dayFormat(locale).pattern.match(/\p{L}[\p{L}\p{M}]*/gu)!;
      expect(new Set(parts.slice(0, 3)).size, `${locale}: ${parts.join()}`).toBe(3);
    }
  });
});

describe('typing a day', () => {
  /** One character after the other, as in the field. */
  const type = (text: string, locale = 'pt-BR') =>
    [...text].reduce((typed, char) => separateDay(withoutLetters(typed + char), locale), '');

  it.each([
    ['2', '2'],
    ['29', '29'],
    ['291', '29/1'],
    ['29122026', '29/12/2026'],
    ['291220261', '29/12/2026'],
    ['40000000', '40/00/0000'],
    ['29/12/2026', '29/12/2026'],
    ['1/2/2026', '1/2/2026'],
    ['29-12-2026', '29-12-2026'],
    ['2a9 de 12', '29  12'],
  ])('%s turns into %s', (typed, expected) => {
    expect(type(typed)).toBe(expected);
  });

  it('follows the order and the separators of the language', () => {
    expect(type('12292026', 'en-US')).toBe('12/29/2026');
    expect(type('29122026', 'de-DE')).toBe('29.12.2026');
    expect(type('20261229', 'sv-SE')).toBe('2026-12-29');
    expect(type('20261229', 'ko-KR')).toBe('2026. 12. 29');
  });

  it('is always a day that can be read', () => {
    for (const locale of 'pt-BR en-US de-DE bg-BG hu-HU ko-KR ja-JP sv-SE he-IL ar-EG'.split(' ')) {
      const digits = dayFormat(locale).short('2026-12-09').replace(/\D/g, '');
      expect(parseDay(type(digits, locale), locale), locale).toBe('2026-12-09');
    }
  });
});

describe('parseDay', () => {
  it.each([
    ['29/12/2026', 'pt-BR'],
    ['29-12-2026', 'pt-BR'],
    ['29.12.2026', 'pt-BR'],
    [' 29 12 2026 ', 'pt-BR'],
    ['29122026', 'pt-BR'],
    ['12/29/2026', 'en-US'],
    ['12292026', 'en-US'],
    ['2026/12/29', 'ja-JP'],
    ['20261229', 'ja-JP'],
    // The value itself, in any language.
    ['2026-12-29', 'pt-BR'],
  ])('%s in %s', (text, locale) => {
    expect(parseDay(text, locale)).toBe('2026-12-29');
  });

  it('accepts one digit in the day and in the month', () => {
    expect(parseDay('1/2/2026', 'pt-BR')).toBe('2026-02-01');
    expect(parseDay('1/2/2026', 'en-US')).toBe('2026-01-02');
  });

  it.each([
    '',
    '2',
    '29/12',
    '29/12/20',
    '29/12/202',
    '31/02/2026',
    '12/29/2026',
    'tomorrow',
    '2912202',
  ])('refuses "%s"', (text) => {
    expect(parseDay(text, 'pt-BR')).toBeNull();
  });

  it('reads what it writes, in any language', () => {
    for (const locale of 'pt-BR en-US en-GB de-DE bg-BG hu-HU ko-KR ja-JP sv-SE he-IL ar-EG'.split(
      ' ',
    ))
      expect(parseDay(dayFormat(locale).short('2026-03-09'), locale)).toBe('2026-03-09');
  });
});
