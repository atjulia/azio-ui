import { describe, expect, it } from 'vitest';
import { cssValue, cssVarName } from '../src/css.ts';
import { primitives } from '../src/primitives.ts';
import { flatten, resolveTokens, resolveValue } from '../src/resolve.ts';
import { themes } from '../src/semantic.ts';
import type { ThemeName } from '../src/semantic.ts';

const themeNames = Object.keys(themes) as ThemeName[];

describe('temas', () => {
  it('todos os temas definem exatamente as mesmas chaves', () => {
    const keysOf = (name: ThemeName) => flatten(themes[name]).map(({ path }) => path.join('.'));
    const [first, ...rest] = themeNames.map(keysOf);
    for (const keys of rest) expect(keys).toEqual(first);
  });

  it.each(themeNames)('todo alias do tema %s aponta para um primitivo existente', (name) => {
    expect(() => resolveTokens(themes[name], primitives)).not.toThrow();
  });
});

describe('resolveValue', () => {
  it('resolve aliases até o valor bruto', () => {
    expect(resolveValue('{color.blue.600}', primitives)).toBe('#2557d6');
  });

  it('repassa valores que não são alias', () => {
    expect(resolveValue(16, primitives)).toBe(16);
  });

  it('falha com mensagem clara quando o alias não existe', () => {
    expect(() => resolveValue('{color.purple.500}', primitives)).toThrow(/não encontrado/);
  });

  it('detecta aliases circulares', () => {
    const loop = {
      a: { $value: '{b}', $type: 'color' },
      b: { $value: '{a}', $type: 'color' },
    } as const;
    expect(() => resolveValue('{a}', loop)).toThrow(/circular/);
  });
});

describe('saída CSS', () => {
  it('omite o segmento default e converte camelCase em kebab-case', () => {
    expect(cssVarName(['color', 'bg', 'accent', 'default'])).toBe('--azio-color-bg-accent');
    expect(cssVarName(['color', 'text', 'onAccent'])).toBe('--azio-color-text-on-accent');
  });

  it('converte dimensões de px para rem e preserva strings literais', () => {
    expect(cssValue({ $value: 16, $type: 'dimension' })).toBe('1rem');
    expect(cssValue({ $value: 0, $type: 'dimension' })).toBe('0');
    expect(cssValue({ $value: '9999px', $type: 'dimension' })).toBe('9999px');
  });

  it('converte durações para ms e aliases para var()', () => {
    expect(cssValue({ $value: 200, $type: 'duration' })).toBe('200ms');
    expect(cssValue({ $value: '{color.blue.600}', $type: 'color' })).toBe(
      'var(--azio-color-blue-600)',
    );
  });
});

/**
 * Acessibilidade como requisito: os pares de cor que os componentes usam juntos precisam
 * passar no WCAG 2.2 AA em todos os temas. Ao criar um token semântico novo de texto ou
 * borda, adicione o par aqui.
 */
describe('contraste WCAG AA', () => {
  const luminance = (hex: string) => {
    const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const [r, g, b] = channels.map((c) =>
      c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };

  const contrast = (a: string, b: string) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high! + 0.05) / (low! + 0.05);
  };

  const TEXT = 4.5; // texto normal
  const NON_TEXT = 3; // bordas de controles, indicador de foco (WCAG 1.4.11)

  const pairs: Array<[foreground: string, background: string, minimum: number]> = [
    ['color.text.default', 'color.bg.canvas', TEXT],
    ['color.text.default', 'color.bg.surface', TEXT],
    ['color.text.default', 'color.bg.subtle', TEXT],
    ['color.text.default', 'color.bg.neutral.hover', TEXT],
    ['color.text.default', 'color.bg.neutral.active', TEXT],
    ['color.text.subtle', 'color.bg.canvas', TEXT],
    ['color.text.subtle', 'color.bg.surface', TEXT],
    ['color.text.subtle', 'color.bg.subtle', TEXT],
    ['color.text.onAccent', 'color.bg.accent.default', TEXT],
    ['color.text.onAccent', 'color.bg.accent.hover', TEXT],
    ['color.text.onAccent', 'color.bg.accent.active', TEXT],
    ['color.text.onDanger', 'color.bg.danger.default', TEXT],
    ['color.text.onDanger', 'color.bg.danger.hover', TEXT],
    ['color.text.onDanger', 'color.bg.danger.active', TEXT],
    ['color.text.accent', 'color.bg.surface', TEXT],
    ['color.text.danger', 'color.bg.surface', TEXT],
    ['color.text.success', 'color.bg.surface', TEXT],
    ['color.text.warning', 'color.bg.surface', TEXT],
    ['color.border.strong', 'color.bg.surface', NON_TEXT],
    ['color.border.danger', 'color.bg.surface', NON_TEXT],
    ['color.border.accent', 'color.bg.canvas', NON_TEXT],
    ['color.border.accent', 'color.bg.surface', NON_TEXT],
    ['color.text.danger', 'color.bg.canvas', TEXT],
    ['color.border.focus', 'color.bg.canvas', NON_TEXT],
    ['color.border.focus', 'color.bg.surface', NON_TEXT],
  ];

  for (const name of themeNames) {
    const values = resolveTokens(themes[name], primitives);

    it.each(pairs)(`[${name}] %s sobre %s ≥ %d:1`, (foreground, background, minimum) => {
      const ratio = contrast(String(values[foreground]), String(values[background]));
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    });
  }
});
