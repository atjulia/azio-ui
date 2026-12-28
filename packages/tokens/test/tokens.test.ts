import { describe, expect, it } from 'vitest';
import { cssValue, cssVarName } from '../src/css.ts';
import { primitives } from '../src/primitives.ts';
import { flatten, resolveTokens, resolveValue } from '../src/resolve.ts';
import { themes } from '../src/semantic.ts';
import type { ThemeName } from '../src/semantic.ts';
import type { ColorValue } from '../src/types.ts';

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
    expect(resolveValue('{color.blue.600}', primitives)).toMatchObject({
      colorSpace: 'srgb',
      hex: '#1b63f2',
    });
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
    expect(cssVarName(['color', 'bg', 'action', 'default'])).toBe('--azio-color-bg-action');
    expect(cssVarName(['color', 'text', 'onAccent'])).toBe('--azio-color-text-on-accent');
  });

  it('converte dimensões de px para rem', () => {
    expect(cssValue({ $value: { value: 16, unit: 'px' }, $type: 'dimension' })).toBe('1rem');
    expect(cssValue({ $value: { value: 0, unit: 'px' }, $type: 'dimension' })).toBe('0');
  });

  it('escreve cores opacas em hex e translúcidas em rgb()', () => {
    expect(cssValue(primitives.color.white)).toBe('#ffffff');
    expect(cssValue(primitives.color.scrim)).toBe('rgb(10 10 12 / 0.5)');
  });

  it('põe aspas só em nomes de fonte com espaço', () => {
    expect(cssValue({ $value: ['Segoe UI', 'sans-serif'], $type: 'fontFamily' })).toBe(
      '"Segoe UI", sans-serif',
    );
  });

  it('escreve cada camada da sombra, separadas por vírgula', () => {
    expect(cssValue(primitives.shadow.soft)).toBe(
      '0 0.0625rem 0.125rem 0 rgb(10 10 12 / 0.06), 0 0.5rem 1.5rem -0.375rem rgb(10 10 12 / 0.16)',
    );
  });

  it('converte durações, curvas e aliases', () => {
    expect(cssValue({ $value: { value: 200, unit: 'ms' }, $type: 'duration' })).toBe('200ms');
    expect(cssValue({ $value: [0.3, 0.7, 0.2, 1], $type: 'cubicBezier' })).toBe(
      'cubic-bezier(0.3, 0.7, 0.2, 1)',
    );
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

  type Pair = [foreground: string, background: string, minimum: number];

  /** Tudo que fica sobre a página precisa passar em todas as superfícies. */
  const onSurfaces = (foreground: string, minimum: number): Pair[] =>
    ['canvas', 'surface', 'subtle', 'floating'].map((bg) => [
      foreground,
      `color.bg.${bg}`,
      minimum,
    ]);

  /** Texto sobre um preenchimento, em repouso, hover e pressionado. */
  const onFill = (foreground: string, background: string): Pair[] =>
    ['default', 'hover', 'active'].map((state) => [foreground, `${background}.${state}`, TEXT]);

  const pairs: Pair[] = [
    ...onSurfaces('color.text.default', TEXT),
    ...onSurfaces('color.text.subtle', TEXT),
    ...onSurfaces('color.text.accent', TEXT),
    ...onSurfaces('color.text.danger', TEXT),
    ...onSurfaces('color.text.success', TEXT),
    ...onSurfaces('color.text.warning', TEXT),
    ...Object.keys(themes.light.color.text.category).flatMap((name) => [
      ...onSurfaces(`color.text.category.${name}`, TEXT),
      ...onSurfaces(`color.bg.category.${name}`, NON_TEXT),
    ]),
    ...onSurfaces('color.border.strong', NON_TEXT),
    ...onSurfaces('color.border.danger', NON_TEXT),
    ...onSurfaces('color.border.accent', NON_TEXT),
    ...onSurfaces('color.border.focus', NON_TEXT),
    ...onFill('color.text.onAction', 'color.bg.action'),
    ...onFill('color.text.default', 'color.bg.neutral'),
    ...onFill('color.text.onDanger', 'color.bg.danger'),
    // Título do ErrorSummary.
    ...onFill('color.text.default', 'color.bg.danger'),
    // Fundos de status, com o destaque e com o texto comum do Alert.
    ['color.text.onSuccess', 'color.bg.success', TEXT],
    ['color.text.default', 'color.bg.success', TEXT],
    ['color.text.onWarning', 'color.bg.warning', TEXT],
    ['color.text.default', 'color.bg.warning', TEXT],
    ['color.text.onInverse', 'color.bg.inverse', TEXT],
    // A marca de Checkbox, Radio e Switch.
    ['color.text.onAccent', 'color.bg.accent', NON_TEXT],
  ];

  for (const name of themeNames) {
    const values = resolveTokens(themes[name], primitives);
    const hexOf = (path: string) => (values[path] as ColorValue).hex;

    it.each(pairs)(`[${name}] %s sobre %s ≥ %d:1`, (foreground, background, minimum) => {
      const ratio = contrast(hexOf(foreground), hexOf(background));
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    });
  }
});
