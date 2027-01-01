import { describe, expect, it } from 'vitest';
import { primitives } from '../src/primitives.ts';
import { resolveTokens } from '../src/resolve.ts';
import { themes } from '../src/semantic.ts';
import { createThemeCss, findContrastIssues } from '../src/theme.ts';
import type { ThemeOptions } from '../src/theme.ts';
import type { ColorValue } from '../src/types.ts';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};

/** `{ 'bg-action': [light, dark] }` */
const read = (css: string) =>
  Object.fromEntries(
    Array.from(css.matchAll(/--azio-color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)).map(
      ([, name, light, dark]) => [name!, { light: light!, dark: dark! }],
    ),
  );

// The whole range, including the extremes: in steps of 51 per channel.
const steps = ['00', '33', '66', '99', 'cc', 'ff'];
const colors = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));

describe('createThemeCss', () => {
  it.each(['light', 'dark'] as const)(
    'in the %s theme, any color passes the contrast check',
    (theme) => {
      const values = resolveTokens(themes[theme], primitives);
      const surfaces = ['canvas', 'surface', 'floating', 'subtle'].map(
        (name) => (values[`color.bg.${name}`] as ColorValue).hex,
      );
      const failures: string[] = [];
      for (const color of colors) {
        const css = read(createThemeCss({ action: color, accent: color }));
        const check = (name: string, other: string, minimum: number) => {
          if (contrast(css[name]![theme], other) < minimum) failures.push(`${color}: ${name}`);
        };
        for (const state of ['bg-action', 'bg-action-hover', 'bg-action-active'])
          check(state, css['text-on-action']![theme], 4.5);
        for (const surface of surfaces) {
          check('text-accent', surface, 4.5);
          check('border-focus', surface, 3);
          check('border-accent', surface, 3);
        }
        check('bg-accent', css['text-on-accent']![theme], 3);
      }
      expect(failures).toEqual([]);
    },
  );

  it('keeps the color when it already has contrast', () => {
    const css = read(createThemeCss({ action: '#6d28d9', accent: '#6d28d9' }));
    expect(css['bg-action']!.light).toBe('#6d28d9');
    expect(css['text-accent']!.light).toBe('#6d28d9');
  });

  it('uses dark text on light colors', () => {
    const css = read(createThemeCss({ action: '#facc15' }));
    expect(css['bg-action']!.light).toBe('#facc15');
    expect(css['text-on-action']!.light).toBe('#000000');
  });

  it('declares only what was asked for, with variables that exist', () => {
    expect(createThemeCss({})).toBe('');
    expect(Object.keys(read(createThemeCss({ accent: '#6d28d9' }))).sort()).toEqual([
      'bg-accent',
      'border-accent',
      'border-focus',
      'text-accent',
      'text-on-accent',
    ]);
  });

  it.each(['red', '#fff', '#7c3aed; } body { display: none', ''])('rejects %j', (value) => {
    expect(() => createThemeCss({ action: value })).toThrow(/#rrggbb/);
  });
});

describe('createThemeCss with exact values', () => {
  it('sets each theme on its own and keeps the default for the other', () => {
    const css = createThemeCss({
      light: { 'bg.canvas': '#f1f1f3', text: '#18181b' },
      dark: { 'bg.canvas': '#09090b' },
    });
    expect(css).toContain('--azio-color-bg-canvas: light-dark(#f1f1f3, #09090b);');
    expect(css).toContain('--azio-color-text: light-dark(#18181b, #fafafd);');
  });

  it('wins over the color derived from `action`', () => {
    const css = read(
      createThemeCss({ action: '#6d28d9', light: { 'bg.action.hover': '#111111' } }),
    );
    expect(css['bg-action']!.light).toBe('#6d28d9');
    expect(css['bg-action-hover']!.light).toBe('#111111');
  });

  it('derives `accent` against the surfaces of the theme', () => {
    const options = { accent: '#517cd9', light: { 'bg.canvas': '#c8c8d0' } } as const;
    const css = read(createThemeCss(options));
    expect(contrast(css['text-accent']!.light, '#c8c8d0')).toBeGreaterThanOrEqual(4.5);
  });

  it('sets fonts and radius', () => {
    const css = createThemeCss({
      font: { body: 'var(--font-geist), sans-serif', heading: "'Some Font'", headingWeight: 650 },
      radius: { md: 10, lg: 0 },
    });
    expect(css).toContain('--azio-font-family-sans: var(--font-geist), sans-serif;');
    expect(css).toContain("--azio-font-family-heading: 'Some Font';");
    expect(css).toContain('--azio-font-weight-heading: 650;');
    expect(css).toContain('--azio-radius-md: 0.625rem;');
    expect(css).toContain('--azio-radius-lg: 0;');
  });

  it.each<[string, ThemeOptions]>([
    ['a color', { light: { text: 'red' } }],
    ['a color name', { dark: { 'bg.nope': '#000000' } as never }],
    ['a font', { font: { body: 'x; } body { display: none' } }],
    ['an open quote', { font: { heading: "'Geist" } }],
    ['a radius', { radius: { md: Number.NaN } }],
    ['a radius name', { radius: { xl: 1 } as never }],
  ])('rejects %s that is not valid', (_, options) => {
    expect(() => createThemeCss(options)).toThrow(/createThemeCss/);
  });
});

describe('findContrastIssues', () => {
  it('finds nothing in the default themes', () => {
    expect(findContrastIssues({})).toEqual([]);
  });

  it('reports the pair, the theme and the ratio', () => {
    expect(findContrastIssues({ light: { 'text.subtle': '#999999' } })).toContainEqual({
      theme: 'light',
      foreground: 'text.subtle',
      background: 'bg.surface',
      ratio: 2.84,
      minimum: 4.5,
    });
  });
});
