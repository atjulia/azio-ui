/** What the panel of `ColorPicker` moves: the hue in degrees, and the other two from 0 to 100. */
export interface Hsv {
  hue: number;
  saturation: number;
  brightness: number;
}

/**
 * `#rrggbb`, from what people type or paste: in capitals, without the `#`, or with three digits. `null`
 * when it is not a color.
 */
export function parseColor(text: string) {
  const digits = /^\s*#?([\da-f]{3}|[\da-f]{6})\s*$/i.exec(text)?.[1]?.toLowerCase();
  if (!digits) return null;
  return `#${digits.length === 3 ? digits.replace(/./g, '$&$&') : digits}`;
}

export function toHex({ hue, saturation, brightness }: Hsv) {
  const channel = (offset: number) => {
    const position = (offset + hue / 60) % 6;
    const distance = Math.max(0, Math.min(position, 4 - position, 1));
    const value = (brightness / 100) * (1 - (saturation / 100) * distance);
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

/**
 * From `#rrggbb`. A gray has no hue, and black has no saturation either: they come from `previous`, so
 * that going through one of them does not lose the color.
 */
export function toHsv(hex: string, previous: Hsv): Hsv {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    parseInt(hex.slice(start, start + 2), 16),
  ) as [number, number, number];
  const max = Math.max(red, green, blue);
  const range = max - Math.min(red, green, blue);
  const sector =
    max === red
      ? (green - blue) / range + 6
      : max === green
        ? (blue - red) / range + 2
        : (red - green) / range + 4;
  return {
    hue: range ? (sector % 6) * 60 : previous.hue,
    saturation: max ? (range / max) * 100 : previous.saturation,
    brightness: (max / 255) * 100,
  };
}
