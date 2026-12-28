/**
 * Formato do Design Tokens Community Group, versão 2025.10: cada token tem `$value` e `$type`, e a
 * forma do valor depende do tipo. Só os tipos em uso estão declarados.
 * https://www.designtokens.org/tr/2025.10/format/
 */

/** Referência a outro token: `{color.neutral.900}`. */
export type TokenAlias = `{${string}}`;

export interface ColorValue {
  colorSpace: 'srgb';
  /** Vermelho, verde e azul, de 0 a 1. */
  components: [red: number, green: number, blue: number];
  /** De 0 a 1. Ausente = opaca. */
  alpha?: number;
  /** A mesma cor em `#rrggbb`, sem o alfa. Opcional no DTCG; aqui sempre presente. */
  hex: string;
}

/** Medida em px lógicos. Cada plataforma converte na saída (Web → rem, React Native → número). */
export interface DimensionValue {
  value: number;
  unit: 'px';
}

export interface DurationValue {
  value: number;
  unit: 'ms';
}

/** Curva de Bézier: `[x1, y1, x2, y2]`. */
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
  /** Da fonte preferida para a de reserva. */
  fontFamily: string[];
  fontWeight: number;
  number: number;
  /** Uma ou mais camadas, da mais próxima para a mais distante. */
  shadow: ShadowLayer[];
}

export type TokenType = keyof TokenValues;
export type RawValue = TokenValues[TokenType];

/** Token de um tipo específico. O valor pode ser um alias. */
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
  /** Caminho do token, ex.: `['color', 'bg', 'action', 'default']`. */
  path: string[];
  token: Token;
}
