import type { FlatToken, RawValue, Token, TokenAlias, TokenGroup } from './types.ts';

const ALIAS_PATTERN = /^\{([^{}]+)\}$/;

export function isToken(node: Token | TokenGroup): node is Token {
  return '$value' in node && '$type' in node;
}

export function isAlias(value: Token['$value']): value is TokenAlias {
  return typeof value === 'string' && ALIAS_PATTERN.test(value);
}

/** Path that an alias refers to: `{color.blue.600}` → `['color', 'blue', '600']`. */
export function aliasPath(alias: TokenAlias): string[] {
  const match = ALIAS_PATTERN.exec(alias);
  if (!match?.[1]) throw new Error(`Invalid alias: ${alias}`);
  return match[1].split('.');
}

/** Flattens a token tree into a list, in declaration order. */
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
 * Resolves a value by following the chain of aliases to a raw value. `source` is the tree where
 * aliases are looked up (usually the primitives).
 */
export function resolveValue(
  value: Token['$value'],
  source: TokenGroup,
  seen: string[] = [],
): RawValue {
  if (!isAlias(value)) return value;

  const path = aliasPath(value);
  const key = path.join('.');
  if (seen.includes(key)) throw new Error(`Circular alias: ${[...seen, key].join(' → ')}`);

  const target = getToken(source, path);
  if (!target) throw new Error(`Alias not found: ${value}`);

  return resolveValue(target.$value, source, [...seen, key]);
}

/**
 * Raw values of a set of tokens, indexed by dotted path.
 * Useful for platforms without CSS vars (React Native) and for tests.
 */
export function resolveTokens(group: TokenGroup, source: TokenGroup): Record<string, RawValue> {
  return Object.fromEntries(
    flatten(group).map(({ path, token }) => [path.join('.'), resolveValue(token.$value, source)]),
  );
}
