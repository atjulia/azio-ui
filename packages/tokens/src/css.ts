import { aliasPath, flatten, isAlias } from './resolve.ts';
import type { Token, TokenGroup } from './types.ts';

/** Prefixo de todas as CSS vars, para não colidir com variáveis do consumidor. */
export const CSS_VAR_PREFIX = 'azio';

/** Tamanho de fonte raiz usado na conversão px → rem. */
const ROOT_FONT_SIZE = 16;

const toKebab = (segment: string) => segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/**
 * Nome da CSS var de um token. O segmento `default` é omitido:
 * `['color', 'bg', 'accent', 'default']` → `--azio-color-bg-accent`.
 */
export function cssVarName(path: string[]): string {
  const segments = path.filter((segment) => segment !== 'default').map(toKebab);
  return `--${[CSS_VAR_PREFIX, ...segments].join('-')}`;
}

/** Valor CSS de um token. Aliases viram `var(...)`, preservando a rastreabilidade no CSS. */
export function cssValue(token: Token): string {
  const { $value, $type } = token;

  if (isAlias($value)) return `var(${cssVarName(aliasPath($value))})`;

  if (typeof $value === 'number') {
    switch ($type) {
      // Dimensões em rem respeitam o tamanho de fonte configurado pelo usuário.
      case 'dimension':
        return $value === 0 ? '0' : `${$value / ROOT_FONT_SIZE}rem`;
      case 'duration':
        return `${$value}ms`;
      default:
        return String($value);
    }
  }

  return $value;
}

export function cssDeclarations(group: TokenGroup, indent = '  '): string {
  return flatten(group)
    .map(({ path, token }) => `${indent}${cssVarName(path)}: ${cssValue(token)};`)
    .join('\n');
}
