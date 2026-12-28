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

/** A token whose value is no longer an alias. */
type RawToken<T extends TokenType> = {
  $type: T;
  $value: Exclude<TokenOf<T>['$value'], TokenAlias>;
};

/** Prefix of every CSS var, so they do not clash with the consumer's variables. */
export const CSS_VAR_PREFIX = 'azio';

/** Root font size used in the px → rem conversion. */
const ROOT_FONT_SIZE = 16;

const toKebab = (segment: string) => segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/**
 * Name of a token's CSS var. The `default` segment is omitted:
 * `['color', 'bg', 'action', 'default']` → `--azio-color-bg-action`.
 */
export function cssVarName(path: string[]): string {
  const segments = path.filter((segment) => segment !== 'default').map(toKebab);
  return `--${[CSS_VAR_PREFIX, ...segments].join('-')}`;
}

/** A font name with a space needs quotes; a keyword (`sans-serif`) cannot have them. */
const cssFontName = (name: string) => (name.includes(' ') ? `"${name}"` : name);

function cssColor({ components, alpha = 1, hex }: ColorValue): string {
  if (alpha === 1) return hex;
  const channels = components.map((component) => Math.round(component * 255));
  return `rgb(${channels.join(' ')} / ${alpha})`;
}

// Sizes in rem respect the font size set by the user.
const cssDimension = ({ value }: DimensionValue) =>
  value === 0 ? '0' : `${value / ROOT_FONT_SIZE}rem`;

const cssShadowLayer = ({ color, offsetX, offsetY, blur, spread }: ShadowLayer) =>
  [...[offsetX, offsetY, blur, spread].map(cssDimension), cssColor(color)].join(' ');

/** CSS value of a token. Aliases become `var(...)`, which keeps them traceable in the CSS. */
export function cssValue(token: Token): string {
  if (isAlias(token.$value)) return `var(${cssVarName(aliasPath(token.$value))})`;

  // `$type` defines the shape of `$value`, but TypeScript does not relate the two after the alias.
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
