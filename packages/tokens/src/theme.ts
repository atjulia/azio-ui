import { CSS_VAR_PREFIX } from './css.ts';
import { primitives } from './primitives.ts';
import { resolveTokens } from './resolve.ts';
import { themes } from './semantic.ts';
import type { ThemeName } from './semantic.ts';
import type { ColorValue } from './types.ts';

type Rgb = [red: number, green: number, blue: number];

const TEXT = 4.5;
const NON_TEXT = 3;
const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

function parse(name: string, value: string): Rgb {
  // Também impede que uma cor escolhida por quem usa a aplicação injete CSS.
  if (!/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`createThemeCss: "${name}" precisa ser uma cor #rrggbb.`);
  }
  return [1, 3, 5].map((start) => parseInt(value.slice(start, start + 2), 16)) as Rgb;
}

const toHex = (color: Rgb) =>
  `#${color.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;

const mix = (color: Rgb, target: Rgb, amount: number) =>
  color.map((channel, i) => Math.round(channel + (target[i]! - channel) * amount)) as Rgb;

function luminance(color: Rgb) {
  const [r, g, b] = color.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** A cor mais próxima de `color`, na direção de `target`, que passa no contraste com todos. */
function reach(color: Rgb, target: Rgb, against: Rgb[], minimum: number) {
  for (let amount = 0; amount < 1; amount += 0.02) {
    const candidate = mix(color, target, amount);
    if (against.every((other) => contrast(candidate, other) >= minimum)) return candidate;
  }
  return target;
}

const surfacesOf = (name: ThemeName) => {
  const values = resolveTokens(themes[name], primitives);
  return ['canvas', 'surface', 'floating', 'subtle'].map((surface) =>
    parse(surface, (values[`color.bg.${surface}`] as ColorValue).hex),
  );
};

/** Preenchimento com texto em cima, em repouso, hover e pressionado. */
function fill(color: Rgb) {
  // Branco sempre que um pequeno escurecimento bastar; em cores claras, como amarelo, texto escuro.
  const isDark = contrast(color, WHITE) >= NON_TEXT;
  const base = isDark ? reach(color, BLACK, [WHITE], TEXT) : color;
  // Afasta do texto: o contraste só aumenta.
  const away = isDark ? BLACK : WHITE;
  return {
    base,
    hover: mix(base, away, 0.12),
    active: mix(base, away, 0.24),
    text: isDark ? WHITE : BLACK,
  };
}

export interface ThemeColors {
  /** O que a pessoa pode fazer: botão principal. `#rrggbb`. */
  action?: string;
  /** O que está selecionado, focado ou é link. `#rrggbb`. */
  accent?: string;
}

/**
 * CSS que troca as cores principais do Azio, nos temas claro e escuro. Basta uma cor de cada: as
 * variações saem dela, e ela é clareada ou escurecida só o necessário para o contraste passar no
 * WCAG AA.
 *
 * Ponha o resultado em um `<style>` ou em um arquivo CSS, depois dos estilos do Azio.
 *
 * ```tsx
 * <style>{createThemeCss({ action: '#7c3aed', accent: '#7c3aed' })}</style>
 * ```
 */
export function createThemeCss({ action, accent }: ThemeColors): string {
  const declarations: string[] = [];
  // `light-dark()` segue o `color-scheme`, que cada tema do Azio já define.
  const declare = (name: string, light: Rgb, dark: Rgb) =>
    declarations.push(
      `  --${CSS_VAR_PREFIX}-color-${name}: light-dark(${toHex(light)}, ${toHex(dark)});`,
    );
  const darkSurfaces = surfacesOf('dark');

  if (action !== undefined) {
    const color = parse('action', action);
    const light = fill(color);
    // No escuro, um botão quase preto sumiria na página.
    const dark = fill(reach(color, WHITE, darkSurfaces, NON_TEXT));
    declare('bg-action', light.base, dark.base);
    declare('bg-action-hover', light.hover, dark.hover);
    declare('bg-action-active', light.active, dark.active);
    declare('text-on-action', light.text, dark.text);
  }

  if (accent !== undefined) {
    const color = parse('accent', accent);
    const light = reach(color, BLACK, [...surfacesOf('light'), WHITE], TEXT);
    const darkText = reach(color, WHITE, darkSurfaces, TEXT);
    // Precisa contrastar com a página e com a marca branca que leva por cima.
    const darkFill = reach(reach(color, WHITE, darkSurfaces, NON_TEXT), BLACK, [WHITE], NON_TEXT);
    declare('bg-accent', light, darkFill);
    declare('border-accent', light, darkFill);
    declare('border-focus', light, darkText);
    declare('text-accent', light, darkText);
  }

  // Cada `data-theme` redefine as variáveis: precisa delas de novo.
  return declarations.length === 0 ? '' : `:root,\n[data-theme] {\n${declarations.join('\n')}\n}\n`;
}
