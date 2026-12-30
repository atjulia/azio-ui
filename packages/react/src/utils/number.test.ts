import { describe, expect, it } from 'vitest';
import { numberFormat, withoutSymbols } from './number.js';

// `Intl` separates with other spaces than the one of the keyboard.
const spaces = (text: string) => text.replace(/\s/g, ' ');

describe('numberFormat', () => {
  it.each([
    ['pt-BR', { currency: 'BRL' }, 1234.5, '1.234,50', '1234,50', 'R$', false],
    ['en-US', { currency: 'USD' }, 1234.5, '1,234.50', '1234.50', '$', false],
    ['de-DE', { currency: 'EUR' }, 1234.5, '1.234,50', '1234,50', '€', true],
    ['ja-JP', { currency: 'JPY' }, 1234, '1,234', '1234', '\uffe5', false],
    ['fr-FR', { decimals: 2 }, 1234.5, '1 234,5', '1234,5', undefined, undefined],
    ['en-IN', {}, 1234567, '12,34,567', '1234567', undefined, undefined],
    ['pt-BR', { unit: 'percent', decimals: 1 }, 12.5, '12,5', '12,5', '%', true],
    ['pt-BR', { unit: 'kilogram' }, 80, '80', '80', 'kg', true],
    ['pt-BR', { currency: 'BRL', decimals: 0 }, 1234, '1.234', '1234', 'R$', false],
  ])('%s %j writes %d as %s', (locale, options, value, full, plain, symbol, isAfter) => {
    const format = numberFormat(locale, options);
    expect(spaces(format.full(value))).toBe(full);
    expect(format.ungroup(format.full(value))).toBe(plain);
    expect(format.symbol?.text).toBe(symbol);
    expect(format.symbol?.isAfter).toBe(isAfter);
    // What it writes, it reads back.
    expect(format.parse(withoutSymbols(format.full(value), false))).toBe(value);
    expect(format.parse(plain)).toBe(value);
  });

  it('knows the name of the symbol', () => {
    expect(numberFormat('pt-BR', { currency: 'BRL' }).symbol?.name).toMatch(/^reais/i);
    expect(numberFormat('pt-BR', { unit: 'percent' }).symbol?.name).toBe('por cento');
  });

  it.each([
    ['1234,5', 1234.5],
    ['1234,50', 1234.5],
    ['1.234,50', 1234.5],
    ['1.234.567,89', 1234567.89],
    ['1.234', 1234],
    ['12.345', 12345],
    [',5', 0.5],
    ['5,', 5],
    ['007', 7],
    ['0', 0],
    ['-5', -5],
    ['-0', 0],
    ['-1.234,5', -1234.5],
    // The period of the numeric keyboard.
    ['10.50', 10.5],
    ['10.5', 10.5],
    ['0.500', 0.5],
    ['1234.5', 1234.5],
    ['1,500', 1.5],
    ['999999999999999', 999999999999999],
  ])('in pt-BR, "%s" is %d', (text, value) => {
    expect(numberFormat('pt-BR', { decimals: 2 }).parse(text)).toBe(value);
  });

  it.each([
    '',
    '-',
    ',',
    '.',
    '1,2,3',
    '1.2.3',
    '1.23,45',
    '1.2345,6',
    '1234.567',
    '10,555',
    '9999999999999999',
  ])('in pt-BR, "%s" is not a number', (text) => {
    expect(numberFormat('pt-BR', { decimals: 2 }).parse(text)).toBeNull();
  });

  it('without decimals, does not round what was typed', () => {
    const { parse } = numberFormat('pt-BR');
    expect(parse('1,5')).toBeNull();
    expect(parse('1.5')).toBeNull();
    expect(parse('1,00')).toBe(1);
  });

  it('sends the number without what floating point adds', () => {
    expect(numberFormat('pt-BR', { currency: 'BRL' }).raw(0.1 + 0.2)).toBe('0.3');
    expect(numberFormat('pt-BR', { currency: 'BRL' }).raw(1234.5)).toBe('1234.5');
  });
});

it.each([
  ['R$ 1.234,50', false, '1.234,50'],
  ['1\u202f234,5 €', false, '1234,5'],
  ['-12', true, '-12'],
  ['−12', true, '-12'],
  ['-12', false, '12'],
  ['1-2', true, '12'],
  ['12abc', false, '12'],
])('withoutSymbols("%s", %s) is "%s"', (text, allowsNegative, clean) => {
  expect(withoutSymbols(text, allowsNegative)).toBe(clean);
});
