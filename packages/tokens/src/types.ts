/**
 * Formato inspirado no Design Tokens Community Group (DTCG): cada token tem `$value` e `$type`.
 *
 * Unidades são neutras de plataforma: dimensões são números em px lógicos. Cada plataforma
 * converte na saída (Web → rem, React Native → número). Isso mantém a fonte da verdade única.
 */
export type TokenType =
  'color' | 'dimension' | 'fontFamily' | 'fontWeight' | 'number' | 'duration' | 'shadow';

/** Referência a outro token, no formato DTCG: `{color.neutral.900}`. */
export type TokenAlias = `{${string}}`;

export interface Token {
  /**
   * Valor bruto ou alias. Em `dimension`, um número é px lógico; uma string é repassada
   * literalmente (útil para valores como `9999px`).
   */
  $value: string | number | TokenAlias;
  $type: TokenType;
  $description?: string;
}

export interface TokenGroup {
  [key: string]: Token | TokenGroup;
}

export interface FlatToken {
  /** Caminho do token, ex.: `['color', 'bg', 'accent', 'default']`. */
  path: string[];
  token: Token;
}
