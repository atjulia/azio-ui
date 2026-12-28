import { aliasPath, flatten, isAlias } from './resolve.ts';
import type {
  ColorValue,
  DimensionValue,
  ShadowLayer,
  Token,
  TokenAlias,
  TokenGroup,
  TokenOf,
  TokenType,
} from './types.ts';

/** Token cujo valor já não é um alias. */
type RawToken<T extends TokenType> = {
  $type: T;
  $value: Exclude<TokenOf<T>['$value'], TokenAlias>;
};

/** Prefixo de todas as CSS vars, para não colidir com variáveis do consumidor. */
export const CSS_VAR_PREFIX = 'azio';

/** Tamanho de fonte raiz usado na conversão px → rem. */
const ROOT_FONT_SIZE = 16;

const toKebab = (segment: string) => segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/**
 * Nome da CSS var de um token. O segmento `default` é omitido:
 * `['color', 'bg', 'action', 'default']` → `--azio-color-bg-action`.
 */
export function cssVarName(path: string[]): string {
  const segments = path.filter((segment) => segment !== 'default').map(toKebab);
  return `--${[CSS_VAR_PREFIX, ...segments].join('-')}`;
}

/** Nome de fonte com espaço precisa de aspas; palavra-chave (`sans-serif`) não pode ter. */
const cssFontName = (name: string) => (name.includes(' ') ? `"${name}"` : name);

function cssColor({ components, alpha = 1, hex }: ColorValue): string {
  if (alpha === 1) return hex;
  const channels = components.map((component) => Math.round(component * 255));
  return `rgb(${channels.join(' ')} / ${alpha})`;
}

// Medidas em rem respeitam o tamanho de fonte configurado pelo usuário.
const cssDimension = ({ value }: DimensionValue) =>
  value === 0 ? '0' : `${value / ROOT_FONT_SIZE}rem`;

const cssShadowLayer = ({ color, offsetX, offsetY, blur, spread }: ShadowLayer) =>
  [...[offsetX, offsetY, blur, spread].map(cssDimension), cssColor(color)].join(' ');

/** Valor CSS de um token. Aliases viram `var(...)`, preservando a rastreabilidade no CSS. */
export function cssValue(token: Token): string {
  if (isAlias(token.$value)) return `var(${cssVarName(aliasPath(token.$value))})`;

  // O `$type` define a forma do `$value`, mas o TypeScript não relaciona os dois depois do alias.
  const { $type, $value } = token as { [T in TokenType]: RawToken<T> }[TokenType];
  switch ($type) {
    case 'color':
      return cssColor($value);
    case 'dimension':
      return cssDimension($value);
    case 'duration':
      return `${$value.value}${$value.unit}`;
    case 'cubicBezier':
      return `cubic-bezier(${$value.join(', ')})`;
    case 'fontFamily':
      return $value.map(cssFontName).join(', ');
    case 'shadow':
      return $value.map(cssShadowLayer).join(', ');
    case 'fontWeight':
    case 'number':
      return String($value);
  }
}

export function cssDeclarations(group: TokenGroup, indent = '  '): string {
  return flatten(group)
    .map(({ path, token }) => `${indent}${cssVarName(path)}: ${cssValue(token)};`)
    .join('\n');
}
