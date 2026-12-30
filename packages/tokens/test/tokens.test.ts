import { describe, expect, it } from 'vitest';
import { contrastPairs } from '../src/contrast.ts';
import { cssValue, cssVarName } from '../src/css.ts';
import { primitives } from '../src/primitives.ts';
import { flatten, resolveTokens, resolveValue } from '../src/resolve.ts';
import { themes } from '../src/semantic.ts';
import type { ThemeName } from '../src/semantic.ts';
import type { ColorValue } from '../src/types.ts';

const themeNames = Object.keys(themes) as ThemeName[];

describe('themes', () => {
  it('all themes define exactly the same keys', () => {
    const keysOf = (name: ThemeName) => flatten(themes[name]).map(({ path }) => path.join('.'));
    const [first, ...rest] = themeNames.map(keysOf);
    for (const keys of rest) expect(keys).toEqual(first);
  });

  it.each(themeNames)('every alias in the %s theme points to an existing primitive', (name) => {
    expect(() => resolveTokens(themes[name], primitives)).not.toThrow();
  });
});

describe('resolveValue', () => {
  it('resolves aliases to the raw value', () => {
    expect(resolveValue('{color.blue.600}', primitives)).toMatchObject({
      colorSpace: 'srgb',
      hex: '#1b63f2',
    });
  });

  it('passes through values that are not an alias', () => {
    expect(resolveValue(16, primitives)).toBe(16);
  });

  it('fails with a clear message when the alias does not exist', () => {
    expect(() => resolveValue('{color.magenta.500}', primitives)).toThrow(/not found/);
  });

  it('detects circular aliases', () => {
    const loop = {
      a: { $value: '{b}', $type: 'color' },
      b: { $value: '{a}', $type: 'color' },
    } as const;
    expect(() => resolveValue('{a}', loop)).toThrow(/Circular/);
  });
});

describe('CSS output', () => {
  it('omits the default segment and converts camelCase to kebab-case', () => {
    expect(cssVarName(['color', 'bg', 'action', 'default'])).toBe('--azio-color-bg-action');
    expect(cssVarName(['color', 'text', 'onAccent'])).toBe('--azio-color-text-on-accent');
  });

  it('converts dimensions from px to rem', () => {
    expect(cssValue({ $value: { value: 16, unit: 'px' }, $type: 'dimension' })).toBe('1rem');
    expect(cssValue({ $value: { value: 0, unit: 'px' }, $type: 'dimension' })).toBe('0');
  });

  it('writes opaque colors in hex and translucent ones in rgb()', () => {
    expect(cssValue(primitives.color.white)).toBe('#ffffff');
    expect(cssValue(primitives.color.scrim)).toBe('rgb(10 10 12 / 0.5)');
  });

  it('quotes only font names with a space', () => {
    expect(cssValue({ $value: ['Segoe UI', 'sans-serif'], $type: 'fontFamily' })).toBe(
      '"Segoe UI", sans-serif',
    );
  });

  it('writes each shadow layer, separated by commas', () => {
    expect(cssValue(primitives.shadow.soft)).toBe(
      '0 0.0625rem 0.125rem 0 rgb(10 10 12 / 0.06), 0 0.5rem 1.5rem -0.375rem rgb(10 10 12 / 0.16)',
    );
  });

  it('converts durations, curves and aliases', () => {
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
 * Accessibility as a requirement: the color pairs that components use together have to pass
 * WCAG 2.2 AA in every theme. When creating a new semantic text or border token, add the pair to
 * `src/contrast.ts`.
 */
describe('WCAG AA contrast', () => {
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

  for (const name of themeNames) {
    const values = resolveTokens(themes[name], primitives);
    const hexOf = (path: string) => (values[`color.${path}`] as ColorValue).hex;

    it.each(contrastPairs)(`[${name}] %s on %s ≥ %d:1`, (foreground, background, minimum) => {
      const ratio = contrast(hexOf(foreground), hexOf(background));
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    });
  }

  it('every category has its pairs', () => {
    const covered = new Set(contrastPairs.map(([foreground]) => foreground));
    for (const name of Object.keys(themes.light.color.text.category)) {
      expect(covered).toContain(`text.category.${name}`);
      expect(covered).toContain(`bg.category.${name}`);
    }
  });
});
