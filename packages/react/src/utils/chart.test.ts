import { primitives, resolveTokens, themes } from '@azio-ui/tokens';
import type { ColorValue } from '@azio-ui/tokens';
import { describe, expect, it } from 'vitest';
import { CHART_COLORS } from './chart.js';

type Color = [number, number, number];

const linear = (hex: string) =>
  [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Color;

const times = (matrix: Color[], [x, y, z]: Color) =>
  matrix.map(([a, b, c]) => a * x + b * y + c * z) as Color;

/** What people with each kind of color blindness see (Machado, Oliveira and Fernandes, 2009). */
const visions: Record<string, Color[]> = {
  'full color vision': [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
};

/** OKLab, where the distance is close to how different two colors look. */
const toLab = (color: Color) =>
  times(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    times(
      [
        [0.4122214708, 0.5363325363, 0.0514459929],
        [0.2119034982, 0.6806995451, 0.1073969566],
        [0.0883024619, 0.2817188376, 0.6299787005],
      ],
      color,
    ).map(Math.cbrt) as Color,
  );

describe.each(Object.entries(themes))('the colors of a chart in the %s theme', (_, theme) => {
  const values = resolveTokens(theme, primitives);
  const hexOf = (name: string) => (values[`color.bg.category.${name}`] as ColorValue).hex!;
  const difference = (a: string, b: string, vision: Color[]) => {
    const [first, second] = [a, b].map((hex) =>
      toLab(times(vision, linear(hex)).map((c) => Math.min(Math.max(c, 0), 1)) as Color),
    ) as [Color, Color];
    return 100 * Math.hypot(...first.map((channel, index) => channel - second[index]!));
  };

  // In a ring, the last one is next to the first.
  it.each([2, 3, 4, 5, 6])('%d in a ring: each one is told apart from the next', (count) => {
    const colors = CHART_COLORS.slice(0, count).map(hexOf);
    for (const [name, vision] of Object.entries(visions))
      colors.forEach((color, index) =>
        expect(difference(color, colors[(index + 1) % count]!, vision)).toBeGreaterThan(
          name === 'full color vision' ? 15 : 8,
        ),
      );
  });
});
