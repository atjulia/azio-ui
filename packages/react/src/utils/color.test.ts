import { describe, expect, it } from 'vitest';
import { parseColor, toHex, toHsv } from './color.js';

const none = { hue: 0, saturation: 0, brightness: 0 };

describe('parseColor', () => {
  it.each([
    ['#a651f0', '#a651f0'],
    ['A651F0', '#a651f0'],
    [' #A651F0\n', '#a651f0'],
    ['#fA0', '#ffaa00'],
  ])('reads %j', (text, color) => expect(parseColor(text)).toBe(color));

  it.each(['', '#', '#a6', '#a651', '#a651f', '#a651f0ff', '#ggg', 'red', 'rgb(1, 2, 3)', '##fff'])(
    'refuses %j',
    (text) => expect(parseColor(text)).toBeNull(),
  );
});

describe('toHsv and toHex', () => {
  it.each([
    ['#ff0000', 0, 100, 100],
    ['#ffff00', 60, 100, 100],
    ['#00ff00', 120, 100, 100],
    ['#00ffff', 180, 100, 100],
    ['#0000ff', 240, 100, 100],
    ['#ff00ff', 300, 100, 100],
    ['#a651f0', 272, 66, 94],
  ])('%s', (hex, hue, saturation, brightness) => {
    const color = toHsv(hex, none);
    expect(Math.round(color.hue)).toBe(hue);
    expect(Math.round(color.saturation)).toBe(saturation);
    expect(Math.round(color.brightness)).toBe(brightness);
  });

  // The panel follows the value until the two are the same: a color that changed would never stop.
  it('gives back the same color', () => {
    const changed: string[] = [];
    // A step that shares no factor with the number of colors goes through all kinds of them.
    for (let color = 0; color <= 0xffffff; color += 97) {
      const hex = `#${color.toString(16).padStart(6, '0')}`;
      if (toHex(toHsv(hex, none)) !== hex) changed.push(hex);
    }
    expect(changed).toEqual([]);
  });

  it('a gray keeps the hue, and black keeps the saturation too', () => {
    const previous = { hue: 272, saturation: 66, brightness: 94 };
    expect(toHsv('#808080', previous)).toMatchObject({ hue: 272, saturation: 0 });
    expect(toHsv('#000000', previous)).toEqual({ hue: 272, saturation: 66, brightness: 0 });
  });

  it('the end of the hue is red again', () => {
    expect(toHex({ hue: 360, saturation: 100, brightness: 100 })).toBe('#ff0000');
  });
});
