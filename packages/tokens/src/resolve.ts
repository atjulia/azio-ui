import type { FlatToken, Token, TokenAlias, TokenGroup } from './types.ts';

const ALIAS_PATTERN = /^\{([^{}]+)\}$/;

export function isToken(node: Token | TokenGroup): node is Token {
  return '$value' in node && '$type' in node;
}

export function isAlias(value: Token['$value']): value is TokenAlias {
  return typeof value === 'string' && ALIAS_PATTERN.test(value);
}

/** Caminho referenciado por um alias: `{color.blue.600}` → `['color', 'blue', '600']`. */
export function aliasPath(alias: TokenAlias): string[] {
  const match = ALIAS_PATTERN.exec(alias);
  if (!match?.[1]) throw new Error(`Alias inválido: ${alias}`);
  return match[1].split('.');
}

/** Achata uma árvore de tokens em uma lista, na ordem de declaração. */
export function flatten(group: TokenGroup, prefix: string[] = []): FlatToken[] {
  return Object.entries(group).flatMap(([key, node]) => {
    const path = [...prefix, key];
    return isToken(node) ? [{ path, token: node }] : flatten(node, path);
  });
}

export function getToken(group: TokenGroup, path: string[]): Token | undefined {
  let node: Token | TokenGroup | undefined = group;
  for (const key of path) {
    if (!node || isToken(node)) return undefined;
    node = node[key];
  }
  return node && isToken(node) ? node : undefined;
}

/**
 * Resolve um valor seguindo a cadeia de aliases até um valor bruto. `source` é a árvore
 * onde os aliases são procurados (normalmente os primitivos).
 */
export function resolveValue(
  value: Token['$value'],
  source: TokenGroup,
  seen: string[] = [],
): string | number {
  if (!isAlias(value)) return value;

  const path = aliasPath(value);
  const key = path.join('.');
  if (seen.includes(key)) throw new Error(`Alias circular: ${[...seen, key].join(' → ')}`);

  const target = getToken(source, path);
  if (!target) throw new Error(`Alias não encontrado: ${value}`);

  return resolveValue(target.$value, source, [...seen, key]);
}

/**
 * Valores brutos de um conjunto de tokens, indexados pelo caminho com pontos.
 * Útil para plataformas sem CSS vars (React Native) e para testes.
 */
export function resolveTokens(
  group: TokenGroup,
  source: TokenGroup,
): Record<string, string | number> {
  return Object.fromEntries(
    flatten(group).map(({ path, token }) => [path.join('.'), resolveValue(token.$value, source)]),
  );
}
