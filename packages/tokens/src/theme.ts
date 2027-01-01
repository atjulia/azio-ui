import {
  contrast,
  contrastPairs,
  NON_TEXT_CONTRAST as NON_TEXT,
  parseHex,
  TEXT_CONTRAST as TEXT,
} from './contrast.ts';
import type { Rgb } from './contrast.ts';
import { cssValue, cssVarName } from './css.ts';
import { primitives } from './primitives.ts';
import { flatten, resolveValue } from './resolve.ts';
import { themes } from './semantic.ts';
import type { Theme, ThemeName } from './semantic.ts';
import type { ColorValue, Token, TokenOf } from './types.ts';

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
const THEME_NAMES = ['light', 'dark'] as const satisfies ThemeName[];

type Join<Prefix extends string, Key extends string> = Key extends 'default'
  ? Prefix
  : Prefix extends ''
    ? Key
    : `${Prefix}.${Key}`;

type Paths<Group, Prefix extends string = ''> = {
  [Key in keyof Group & string]: Group[Key] extends Token
    ? Join<Prefix, Key>
    : Paths<Group[Key], Join<Prefix, Key>>;
}[keyof Group & string];

/** A semantic color, such as `bg.canvas`, `text.subtle` or `text.category.blue`. */
export type ThemeColorName = Paths<Theme['color']>;

export interface ThemeColors {
  /** What people can do: the main button. `#rrggbb`. */
  action?: string;
  /** What is selected, focused or a link. `#rrggbb`. */
  accent?: string;
}

export interface ThemeOptions extends ThemeColors {
  /** Exact colors for the light theme, in `#rrggbb`. They win over `action` and `accent`. */
  light?: Partial<Record<ThemeColorName, string>>;
  /** Exact colors for the dark theme, in `#rrggbb`. They win over `action` and `accent`. */
  dark?: Partial<Record<ThemeColorName, string>>;
  /** CSS `font-family` lists. Loading the fonts is up to the application. */
  font?: {
    body?: string;
    /** Titles of dialogs and cards. Same as `body` when omitted. */
    heading?: string;
    headingWeight?: number;
  };
  /** Corner radius in px: `sm` for marks, `md` for controls and `lg` for containers. */
  radius?: { sm?: number; md?: number; lg?: number };
}

export interface ContrastIssue {
  theme: ThemeName;
  foreground: ThemeColorName;
  background: ThemeColorName;
  ratio: number;
  minimum: number;
}

function parse(name: string, value: string): Rgb {
  // Also keeps a color picked by an end user from injecting CSS.
  if (!/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`createThemeCss: "${name}" must be a #rrggbb color.`);
  }
  return parseHex(value);
}

const toHex = (color: Rgb) =>
  `#${color.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;

const mix = (color: Rgb, target: Rgb, amount: number) =>
  color.map((channel, i) => Math.round(channel + (target[i]! - channel) * amount)) as Rgb;

/** The color closest to `color`, towards `target`, that has enough contrast with all others. */
function reach(color: Rgb, target: Rgb, against: Rgb[], minimum: number) {
  for (let amount = 0; amount < 1; amount += 0.02) {
    const candidate = mix(color, target, amount);
    if (against.every((other) => contrast(candidate, other) >= minimum)) return candidate;
  }
  return target;
}

/** A fill with text on top: at rest, hovered and pressed. */
function fill(color: Rgb) {
  // White text whenever darkening a little is enough; light colors, like yellow, get dark text.
  const isDark = contrast(color, WHITE) >= NON_TEXT;
  const base = isDark ? reach(color, BLACK, [WHITE], TEXT) : color;
  // Moves away from the text, so contrast only goes up.
  const away = isDark ? BLACK : WHITE;
  return {
    base,
    hover: mix(base, away, 0.12),
    active: mix(base, away, 0.24),
    text: isDark ? WHITE : BLACK,
  };
}

const publicName = (path: string) =>
  path
    .split('.')
    .filter((segment) => segment !== 'default')
    .join('.') as ThemeColorName;

/** `path` (as in `bg.action.default`) → token, for each theme. */
const colorTokens = Object.fromEntries(
  THEME_NAMES.map((theme) => [
    theme,
    new Map(
      flatten(themes[theme].color).map(({ path, token }) => [
        path.join('.'),
        {
          $type: 'color',
          $value: resolveValue(token.$value, primitives) as ColorValue,
        } satisfies TokenOf<'color'>,
      ]),
    ),
  ]),
) as Record<ThemeName, Map<string, { $type: 'color'; $value: ColorValue }>>;

const pathByName = new Map([...colorTokens.light.keys()].map((path) => [publicName(path), path]));

/** Colors that differ from the default themes, by token path. */
function resolveColors({ action, accent, ...options }: ThemeOptions) {
  const changes = { light: new Map<string, Rgb>(), dark: new Map<string, Rgb>() };

  const exact = THEME_NAMES.flatMap((theme) =>
    Object.entries(options[theme] ?? {}).map(([name, value]) => {
      const path = pathByName.get(name as ThemeColorName);
      if (!path) throw new Error(`createThemeCss: unknown color "${name}".`);
      return { theme, path, color: parse(`${theme}["${name}"]`, value) };
    }),
  );
  const applyExact = () =>
    exact.forEach(({ theme, path, color }) => changes[theme].set(path, color));

  // First, because `action` and `accent` have to contrast with the surfaces in use.
  applyExact();
  const surfacesOf = (theme: ThemeName) =>
    ['bg.canvas', 'bg.surface', 'bg.floating', 'bg.subtle'].map(
      (path) => changes[theme].get(path) ?? parseHex(colorTokens[theme].get(path)!.$value.hex),
    );
  const [lightSurfaces, darkSurfaces] = [surfacesOf('light'), surfacesOf('dark')];
  const set = (path: string, light: Rgb, dark: Rgb) => {
    changes.light.set(path, light);
    changes.dark.set(path, dark);
  };

  if (action !== undefined) {
    const color = parse('action', action);
    const light = fill(color);
    // In the dark theme, an almost black button would vanish into the page.
    const dark = fill(reach(color, WHITE, darkSurfaces, NON_TEXT));
    set('bg.action.default', light.base, dark.base);
    set('bg.action.hover', light.hover, dark.hover);
    set('bg.action.active', light.active, dark.active);
    set('text.onAction', light.text, dark.text);
  }

  if (accent !== undefined) {
    const color = parse('accent', accent);
    const light = reach(color, BLACK, [...lightSurfaces, WHITE], TEXT);
    const darkText = reach(color, WHITE, darkSurfaces, TEXT);
    // Has to contrast with the page and with the white mark on top of it.
    const darkFill = reach(reach(color, WHITE, darkSurfaces, NON_TEXT), BLACK, [WHITE], NON_TEXT);
    set('bg.accent', light, darkFill);
    set('border.accent', light, darkFill);
    set('border.focus', light, darkText);
    set('text.accent', light, darkText);
    set('text.onAccent', WHITE, WHITE);
  }

  applyExact();
  return changes;
}

function fontFamily(name: string, value: string) {
  const quotes = value.replace(/[^'"]/g, '');
  if (!/^[\w\s,'"().-]+$/.test(value) || !/^(?:''|"")*$/.test(quotes)) {
    throw new Error(`createThemeCss: "${name}" must be a font-family list.`);
  }
  return value;
}

function number(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`createThemeCss: "${name}" must be a positive number.`);
  }
  return value;
}

/**
 * CSS that applies the application's own theme to Azio, light and dark.
 *
 * `action` and `accent` take one color each: variations are derived from it, and it is lightened or
 * darkened only as much as needed to meet WCAG AA. For full control, set exact colors in `light` and
 * `dark`, and check them with `findContrastIssues`.
 *
 * Put the result in a `<style>` or in a CSS file, after the Azio styles.
 *
 * ```tsx
 * <style>
 *   {createThemeCss({
 *     action: '#7c3aed',
 *     light: { 'bg.canvas': '#f1f1f3' },
 *     dark: { 'bg.canvas': '#09090b' },
 *     font: { body: 'Geist, sans-serif' },
 *     radius: { md: 10 },
 *   })}
 * </style>
 * ```
 */
export function createThemeCss(options: ThemeOptions): string {
  const declarations: string[] = [];
  const declare = (path: string[], value: string) =>
    declarations.push(`  ${cssVarName(path)}: ${value};`);

  const { light, dark } = resolveColors(options);
  // `light-dark()` follows `color-scheme`, which every Azio theme already sets.
  for (const [path, token] of colorTokens.light) {
    const [lightColor, darkColor] = [light.get(path), dark.get(path)];
    if (!lightColor && !darkColor) continue;
    declare(
      ['color', ...path.split('.')],
      `light-dark(${lightColor ? toHex(lightColor) : cssValue(token)}, ${
        darkColor ? toHex(darkColor) : cssValue(colorTokens.dark.get(path)!)
      })`,
    );
  }

  const { body, heading, headingWeight } = options.font ?? {};
  if (body !== undefined) declare(['font', 'family', 'sans'], fontFamily('font.body', body));
  if (heading !== undefined) {
    declare(['font', 'family', 'heading'], fontFamily('font.heading', heading));
  }
  if (headingWeight !== undefined) {
    declare(['font', 'weight', 'heading'], String(number('font.headingWeight', headingWeight)));
  }
  for (const [size, value] of Object.entries(options.radius ?? {})) {
    if (!['sm', 'md', 'lg'].includes(size)) {
      throw new Error(`createThemeCss: unknown radius "${size}".`);
    }
    if (value === undefined) continue;
    const token: Token = {
      $type: 'dimension',
      $value: { value: number(`radius.${size}`, value), unit: 'px' },
    };
    declare(['radius', size], cssValue(token));
  }

  // Each `data-theme` sets the variables again, so it needs them too.
  return declarations.length === 0 ? '' : `:root,\n[data-theme] {\n${declarations.join('\n')}\n}\n`;
}

/**
 * Color pairs that components use together and that miss WCAG AA in the given theme. Meant for a test
 * in the application: an empty list means the theme is safe.
 *
 * ```ts
 * expect(findContrastIssues(theme)).toEqual([]);
 * ```
 */
export function findContrastIssues(options: ThemeOptions): ContrastIssue[] {
  const changes = resolveColors(options);
  return THEME_NAMES.flatMap((theme) => {
    const colorOf = (path: string) =>
      changes[theme].get(path) ?? parseHex(colorTokens[theme].get(path)!.$value.hex);
    return contrastPairs.flatMap(([foreground, background, minimum]) => {
      const ratio = contrast(colorOf(foreground), colorOf(background));
      if (ratio >= minimum) return [];
      return {
        theme,
        foreground: publicName(foreground),
        background: publicName(background),
        // Rounded down: 4.499 must not read as 4.5.
        ratio: Math.floor(ratio * 100) / 100,
        minimum,
      };
    });
  });
}
