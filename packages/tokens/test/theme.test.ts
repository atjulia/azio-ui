import { describe, expect, it } from 'vitest';
import { primitives } from '../src/primitives.ts';
import { resolveTokens } from '../src/resolve.ts';
import { themes } from '../src/semantic.ts';
import { createThemeCss } from '../src/theme.ts';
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

/** `{ 'bg-action': [claro, escuro] }` */
const read = (css: string) =>
  Object.fromEntries(
    Array.from(css.matchAll(/--azio-color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)).map(
      ([, name, light, dark]) => [name!, { light: light!, dark: dark! }],
    ),
  );

// Toda a gama, inclusive os extremos: de 51 em 51 por canal.
const steps = ['00', '33', '66', '99', 'cc', 'ff'];
const colors = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));

describe('createThemeCss', () => {
  it.each(['light', 'dark'] as const)('no tema %s, qualquer cor passa no contraste', (theme) => {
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
      check('bg-accent', '#ffffff', 3);
    }
    expect(failures).toEqual([]);
  });

  it('mantém a cor quando ela já tem contraste', () => {
    const css = read(createThemeCss({ action: '#6d28d9', accent: '#6d28d9' }));
    expect(css['bg-action']!.light).toBe('#6d28d9');
    expect(css['text-accent']!.light).toBe('#6d28d9');
  });

  it('usa texto escuro sobre cores claras', () => {
    const css = read(createThemeCss({ action: '#facc15' }));
    expect(css['bg-action']!.light).toBe('#facc15');
    expect(css['text-on-action']!.light).toBe('#000000');
  });

  it('só declara o que foi pedido, com variáveis que existem', () => {
    expect(createThemeCss({})).toBe('');
    expect(Object.keys(read(createThemeCss({ accent: '#6d28d9' })))).toEqual([
      'bg-accent',
      'border-accent',
      'border-focus',
      'text-accent',
    ]);
  });

  it.each(['red', '#fff', '#7c3aed; } body { display: none', ''])('recusa %j', (value) => {
    expect(() => createThemeCss({ action: value })).toThrow(/#rrggbb/);
  });
});
