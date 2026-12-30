export interface NumberOptions {
  decimals?: number | undefined;
  currency?: string | undefined;
  unit?: string | undefined;
}

interface NumberFormat {
  /** 1.234,50 */
  full: (value: number) => string;
  /** From 1.234,50 to 1234,50, to be edited: the separators of thousands would be in the way. */
  ungroup: (text: string) => string;
  /** 1234.5, as `<input type="number">` sends it. */
  raw: (value: number) => string;
  /** The number in a text, in the format of the language. `null` if it is not one. */
  parse: (text: string) => number | null;
  decimals: number;
  /** R$, kg or %, with the name and the side of the number where the language puts it. */
  symbol: { text: string; name: string; isAfter: boolean } | null;
}

const formats = new Map<string, NumberFormat>();

/** From here on, a number in JavaScript is no longer exact. */
const MAX_DIGITS = 15;

/** 1.234.567, or 12,34,567 in India, with any separator. */
const GROUPS = /^[1-9]\d{0,2}(\D\d{2,3})*\D\d{3}$/;

/** How the language writes a number. Creating an `Intl` formatter is slow, so there is one for each. */
export function numberFormat(locale: string, options: NumberOptions = {}): NumberFormat {
  const { currency, unit } = options;
  const key = [locale, options.decimals, currency, unit].join();
  const known = formats.get(key);
  if (known) return known;

  const create = (options: Intl.NumberFormatOptions) =>
    // Some languages have other digits, which the keyboard of the phone does not have.
    new Intl.NumberFormat(locale, { numberingSystem: 'latn', ...options });
  const money = currency === undefined ? null : create({ style: 'currency', currency });
  // Two for reais and dollars, none for yen.
  const decimals = options.decimals ?? money?.resolvedOptions().maximumFractionDigits ?? 0;
  const digits: Intl.NumberFormatOptions = {
    // R$ 10,50, and not R$ 10,5.
    minimumFractionDigits: money ? decimals : 0,
    maximumFractionDigits: decimals,
  };
  const full = create(digits);
  const sample = create({ minimumFractionDigits: 1 }).formatToParts(1234567.5);
  const separatorOf = (kind: Intl.NumberFormatPart['type']) =>
    sample.find(({ type }) => type === kind)?.value ?? '';
  const separator = separatorOf('decimal');
  const group = separatorOf('group');

  const parse = (text: string) => {
    const [whole = '', fraction = '', ...rest] = text.replace(/[-−]/, '').split(separator);
    if (rest.length > 0) return null;
    let integer = whole;
    let decimal = fraction;
    if (GROUPS.test(whole)) {
      integer = whole.replace(/\D/g, '');
    } else if (!text.includes(separator)) {
      // The numeric keyboard has a period in every language: 10.50 is not 1050.
      const parts = whole.split(/[.,]/);
      if (parts.length > 2) return null;
      [integer = '', decimal = ''] = parts;
    }
    decimal = decimal.replace(/0+$/, '');
    if (!/^\d*$/.test(integer + decimal) || !/\d/.test(text)) return null;
    // More digits than the field takes: rounding would change what was typed.
    if (decimal.length > decimals) return null;
    if (integer.replace(/^0+/, '').length + decimal.length > MAX_DIGITS) return null;
    const value = Number(`${integer || 0}.${decimal || 0}`);
    return value && /^[-−]/.test(text) ? -value : value;
  };

  const symbolParts = (display: 'short' | 'long') => {
    if (currency === undefined && unit === undefined) return [];
    const style: Intl.NumberFormatOptions =
      currency === undefined
        ? { style: 'unit', unit: unit!, unitDisplay: display }
        : { style: 'currency', currency, currencyDisplay: display === 'long' ? 'name' : 'symbol' };
    return create(style).formatToParts(2);
  };
  const isSymbol = ({ type }: Intl.NumberFormatPart) =>
    type === 'currency' || type === 'unit' || type === 'percentSign';
  const parts = symbolParts('short');
  const index = parts.findIndex(isSymbol);

  const created: NumberFormat = {
    full: full.format,
    ungroup: (text) => (group ? text.replaceAll(group, '') : text),
    raw: (value) => String(Number(value.toFixed(decimals))),
    parse,
    decimals,
    symbol:
      index < 0
        ? null
        : {
            text: parts[index]!.value,
            name: symbolParts('long').find(isSymbol)?.value ?? '',
            isAfter: index > parts.findIndex(({ type }) => type === 'integer'),
          },
  };
  formats.set(key, created);
  return created;
}

/** Only what a number can have, with the sign at the start. */
export const withoutSymbols = (text: string, allowsNegative: boolean) =>
  (allowsNegative && /^\s*[-−]/.test(text) ? '-' : '') + text.replace(/[^\d.,]/g, '');
