import type { ColorValue, ShadowLayer, TokenGroup, TokenOf } from './types.ts';

/**
 * Primitives: the raw palette and scales. Components NEVER consume primitive colors directly —
 * only semantic tokens (see `semantic.ts`). That is what makes themes possible.
 */

/** `#rrggbb` → DTCG color value. */
const colorValue = (hex: string, alpha?: number): ColorValue => {
  const channel = (start: number) =>
    Number((parseInt(hex.slice(start, start + 2), 16) / 255).toFixed(4));
  return {
    colorSpace: 'srgb',
    components: [channel(1), channel(3), channel(5)],
    ...(alpha !== undefined && { alpha }),
    hex,
  };
};
const color = (hex: string, alpha?: number): TokenOf<'color'> => ({
  $value: colorValue(hex, alpha),
  $type: 'color',
});
const px = (value: number): TokenOf<'dimension'> => ({
  $value: { value, unit: 'px' },
  $type: 'dimension',
});
const ms = (value: number): TokenOf<'duration'> => ({
  $value: { value, unit: 'ms' },
  $type: 'duration',
});
/** Vertical shadow: light always comes from above. */
const shadowLayer = (y: number, blur: number, spread: number, alpha: number): ShadowLayer => ({
  color: colorValue('#0a0a0c', alpha),
  offsetX: { value: 0, unit: 'px' },
  offsetY: { value: y, unit: 'px' },
  blur: { value: blur, unit: 'px' },
  spread: { value: spread, unit: 'px' },
});

const scale = (values: Record<string, string>): TokenGroup =>
  Object.fromEntries(Object.entries(values).map(([step, value]) => [step, color(value)]));

export const primitives = {
  color: {
    white: color('#ffffff'),
    black: color('#000000'),
    /** Film over the page while a dialog is open. */
    scrim: color('#0a0a0c', 0.5),
    /** Translucent outline: goes with any background without turning into a hard line. */
    hairline: {
      dark: color('#0a0a0c', 0.08),
      light: color('#ffffff', 0.1),
    },
    neutral: scale({
      50: '#fafafd',
      100: '#f4f4f7',
      150: '#ebebee',
      200: '#e3e3e6',
      300: '#d3d3d6',
      400: '#a1a1a4',
      500: '#868688',
      550: '#77777a',
      600: '#5a5a5d',
      700: '#39393b',
      800: '#2a2a2c',
      850: '#1e1e21',
      900: '#151517',
      950: '#0a0a0c',
    }),
    /** The color of Azio: 300 is the exact one, and the others are the same hue, lighter or darker. */
    lime: scale({
      50: '#f4fee9',
      100: '#e7fcce',
      200: '#d4f9a4',
      300: '#bdf36b',
      400: '#ade259',
      500: '#9ed247',
      600: '#719d1f',
      700: '#4f700c',
      800: '#3d570f',
      900: '#2c3e0d',
      950: '#1a2606',
    }),
    blue: scale({
      50: '#eff6ff',
      100: '#dae9fe',
      200: '#bfdaff',
      300: '#93c1fe',
      400: '#66a6fe',
      500: '#3384fe',
      600: '#1b63f2',
      700: '#144ed1',
      800: '#1a42a8',
      900: '#1d377b',
      950: '#14234d',
    }),
    red: scale({
      50: '#fff2f3',
      100: '#ffe5e6',
      150: '#ffdddd',
      200: '#ffd6d6',
      300: '#ffc3c2',
      400: '#ff7170',
      500: '#f7393b',
      600: '#c80516',
      700: '#ac0311',
      800: '#7c2526',
      850: '#5d2021',
      900: '#501e1f',
      950: '#401a1b',
    }),
    green: scale({
      50: '#effaf3',
      100: '#d8f3e1',
      200: '#b4e6c6',
      300: '#81d2a2',
      400: '#4db77b',
      500: '#2a9b5e',
      600: '#1d7d4a',
      700: '#19643d',
      800: '#175033',
      900: '#14422b',
      950: '#10301f',
    }),
    amber: scale({
      50: '#fffaeb',
      100: '#fff0c6',
      200: '#ffe08a',
      300: '#ffcb4d',
      400: '#ffb624',
      500: '#f59a0b',
      600: '#d47a06',
      700: '#b05a09',
      800: '#8f460e',
      900: '#763a0f',
      950: '#3a2408',
    }),
    // Only the steps that categories use.
    cyan: scale({
      300: '#5cc3ee',
      400: '#22a5da',
      500: '#0891c4',
      700: '#075f86',
    }),
    teal: scale({
      300: '#4fcabd',
      400: '#17a99b',
      500: '#0b978a',
      700: '#0a635b',
    }),
    pink: scale({
      300: '#f08cc0',
      400: '#d95b9f',
      500: '#cb4a90',
      700: '#8a2262',
    }),
    purple: scale({
      300: '#be9df7',
      500: '#8654cc',
      600: '#6c2cb4',
      700: '#5e2b9a',
    }),
  },

  /** 4 px scale. The key is the multiplier: `space.4` = 16 px. */
  space: {
    0: px(0),
    1: px(4),
    2: px(8),
    3: px(12),
    4: px(16),
    5: px(20),
    6: px(24),
    8: px(32),
    10: px(40),
    12: px(48),
    16: px(64),
  },

  /** The larger the surface, the larger the radius: mark (sm), control (md), container (lg). */
  radius: {
    none: px(0),
    sm: px(6),
    md: px(12),
    lg: px(20),
    full: px(9999),
  },

  /** A short layer firms up the outline; the long one gives the distance. */
  shadow: {
    soft: {
      $value: [shadowLayer(1, 2, 0, 0.06), shadowLayer(8, 24, -6, 0.16)],
      $type: 'shadow',
    },
    /** On a dark background, the shadow only shows if it is much stronger. */
    deep: {
      $value: [shadowLayer(1, 2, 0, 0.4), shadowLayer(8, 24, -6, 0.7)],
      $type: 'shadow',
    },
  },

  font: {
    family: {
      sans: {
        $value: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        $type: 'fontFamily',
      },
      /** Titles of dialogs and cards. Follows `sans` until a theme changes it. */
      heading: { $value: '{font.family.sans}', $type: 'fontFamily' },
      mono: {
        $value: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
        $type: 'fontFamily',
      },
    },
    size: {
      xs: px(12),
      sm: px(14),
      md: px(16),
      lg: px(18),
      xl: px(20),
      '2xl': px(24),
      '3xl': px(30),
      '4xl': px(36),
    },
    weight: {
      regular: { $value: 400, $type: 'fontWeight' },
      medium: { $value: 500, $type: 'fontWeight' },
      semibold: { $value: 600, $type: 'fontWeight' },
      bold: { $value: 700, $type: 'fontWeight' },
      heading: { $value: 600, $type: 'fontWeight' },
    },
    lineHeight: {
      tight: { $value: 1.25, $type: 'number' },
      normal: { $value: 1.5, $type: 'number' },
      relaxed: { $value: 1.75, $type: 'number' },
    },
  },

  duration: {
    /** Change of state: color, border. */
    fast: ms(120),
    /** Change of position, entrance and exit. */
    normal: ms(160),
    /** Motion with `easing.spring`, which needs time to settle. */
    slow: ms(240),
  },

  easing: {
    /** Starts fast and settles slowly: the response feels immediate. */
    standard: { $value: [0.3, 0.7, 0.2, 1], $type: 'cubicBezier' },
    /** Overshoots a little and comes back. Only on small parts that respond to a touch. */
    spring: { $value: [0.34, 1.56, 0.64, 1], $type: 'cubicBezier' },
  },
} satisfies TokenGroup;
