export type Rgb = [red: number, green: number, blue: number];

/** Normal text (WCAG 1.4.3). */
export const TEXT_CONTRAST = 4.5;
/** Control outlines and the focus indicator (WCAG 1.4.11). */
export const NON_TEXT_CONTRAST = 3;

export const parseHex = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb;

function luminance(color: Rgb) {
  const [r, g, b] = color.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrast(a: Rgb, b: Rgb) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** Token paths without the leading `color.`. */
export type ContrastPair = [foreground: string, background: string, minimum: number];

/** Whatever sits on the page has to pass on every surface. */
const onSurfaces = (foreground: string, minimum: number): ContrastPair[] =>
  ['canvas', 'surface', 'subtle', 'floating'].map((name) => [foreground, `bg.${name}`, minimum]);

/** Text on a fill: at rest, hovered and pressed. */
const onFill = (foreground: string, background: string): ContrastPair[] =>
  ['default', 'hover', 'active'].map((state) => [
    foreground,
    `${background}.${state}`,
    TEXT_CONTRAST,
  ]);

const CATEGORIES = ['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'];

/** Every pair of colors that components use together. A new text or border token goes here. */
export const contrastPairs: ContrastPair[] = [
  ...['default', 'subtle', 'accent', 'danger', 'success', 'warning'].flatMap((name) =>
    onSurfaces(`text.${name}`, TEXT_CONTRAST),
  ),
  ...CATEGORIES.flatMap((name) => [
    ...onSurfaces(`text.category.${name}`, TEXT_CONTRAST),
    ...onSurfaces(`bg.category.${name}`, NON_TEXT_CONTRAST),
  ]),
  ...['strong', 'danger', 'accent', 'focus'].flatMap((name) =>
    onSurfaces(`border.${name}`, NON_TEXT_CONTRAST),
  ),
  ...onFill('text.onAction', 'bg.action'),
  ...onFill('text.default', 'bg.neutral'),
  ...onFill('text.onDanger', 'bg.danger'),
  // ErrorSummary title.
  ...onFill('text.default', 'bg.danger'),
  // Status backgrounds, with both the highlighted and the regular text of Alert.
  ['text.onSuccess', 'bg.success', TEXT_CONTRAST],
  ['text.default', 'bg.success', TEXT_CONTRAST],
  ['text.onWarning', 'bg.warning', TEXT_CONTRAST],
  ['text.default', 'bg.warning', TEXT_CONTRAST],
  ['text.onInverse', 'bg.inverse', TEXT_CONTRAST],
  // The mark inside Checkbox, Radio and Switch.
  ['text.onAccent', 'bg.accent', NON_TEXT_CONTRAST],
];
