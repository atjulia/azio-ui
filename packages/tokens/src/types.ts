/**
 * Design Tokens Community Group format, version 2025.10: each token has `$value` and `$type`, and
 * the shape of the value depends on the type. Only the types in use are declared.
 * https://www.designtokens.org/tr/2025.10/format/
 */

/** Reference to another token: `{color.neutral.900}`. */
export type TokenAlias = `{${string}}`;

export interface ColorValue {
  colorSpace: 'srgb';
  /** Red, green and blue, from 0 to 1. */
  components: [red: number, green: number, blue: number];
  /** From 0 to 1. Absent = opaque. */
  alpha?: number;
  /** The same color in `#rrggbb`, without alpha. Optional in DTCG; always present here. */
  hex: string;
}

/** Size in logical px. Each platform converts it on output (Web → rem, React Native → number). */
export interface DimensionValue {
  value: number;
  unit: 'px';
}

export interface DurationValue {
  value: number;
  unit: 'ms';
}

/** Bézier curve: `[x1, y1, x2, y2]`. */
export type CubicBezierValue = [x1: number, y1: number, x2: number, y2: number];

export interface ShadowLayer {
  color: ColorValue;
  offsetX: DimensionValue;
  offsetY: DimensionValue;
  blur: DimensionValue;
  spread: DimensionValue;
}

interface TokenValues {
  color: ColorValue;
  dimension: DimensionValue;
  duration: DurationValue;
  cubicBezier: CubicBezierValue;
  /** From the preferred font to the fallback. */
  fontFamily: string[];
  fontWeight: number;
  number: number;
  /** One or more layers, from the closest to the farthest. */
  shadow: ShadowLayer[];
}

export type TokenType = keyof TokenValues;
export type RawValue = TokenValues[TokenType];

/** A token of a specific type. The value can be an alias. */
export interface TokenOf<T extends TokenType> {
  $value: TokenValues[T] | TokenAlias;
  $type: T;
  $description?: string;
}

export type Token = { [T in TokenType]: TokenOf<T> }[TokenType];

export interface TokenGroup {
  [key: string]: Token | TokenGroup;
}

export interface FlatToken {
  /** Path of the token, e.g. `['color', 'bg', 'action', 'default']`. */
  path: string[];
  token: Token;
}
