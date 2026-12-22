import type { TokenGroup, TokenOf } from './types.ts';

/**
 * Primitivos: a paleta e as escalas brutas. Componentes NUNCA consomem cores primitivas
 * diretamente — apenas tokens semânticos (ver `semantic.ts`). É isso que permite temas.
 */

/** `#rrggbb` → valor de cor do DTCG. */
const color = (hex: string, alpha?: number): TokenOf<'color'> => {
  const channel = (start: number) =>
    Number((parseInt(hex.slice(start, start + 2), 16) / 255).toFixed(4));
  return {
    $value: {
      colorSpace: 'srgb',
      components: [channel(1), channel(3), channel(5)],
      ...(alpha !== undefined && { alpha }),
      hex,
    },
    $type: 'color',
  };
};
const px = (value: number): TokenOf<'dimension'> => ({
  $value: { value, unit: 'px' },
  $type: 'dimension',
});
const ms = (value: number): TokenOf<'duration'> => ({
  $value: { value, unit: 'ms' },
  $type: 'duration',
});

const scale = (values: Record<string, string>): TokenGroup =>
  Object.fromEntries(Object.entries(values).map(([step, value]) => [step, color(value)]));

export const primitives = {
  color: {
    white: color('#ffffff'),
    black: color('#000000'),
    /** Película sobre a página enquanto um diálogo está aberto. */
    scrim: color('#121417', 0.6),
    neutral: scale({
      50: '#f7f8fa',
      100: '#eef0f3',
      200: '#dde1e6',
      300: '#c3c9d1',
      400: '#9aa2ad',
      450: '#87909c',
      500: '#737c88',
      600: '#59616c',
      700: '#444b55',
      800: '#2e333a',
      900: '#1d2126',
      950: '#121417',
    }),
    blue: scale({
      50: '#eff5ff',
      100: '#dbe8fe',
      200: '#bfd5fd',
      300: '#93b8fb',
      400: '#6094f6',
      500: '#3b72ee',
      600: '#2557d6',
      700: '#1f45ad',
      800: '#1f3b8a',
      900: '#1e336d',
      950: '#142042',
    }),
    red: scale({
      50: '#fef2f2',
      100: '#fde3e3',
      200: '#fbcbcb',
      300: '#f7a6a6',
      400: '#f07272',
      500: '#e54848',
      600: '#cc2f2f',
      700: '#a92424',
      800: '#8b2222',
      900: '#732222',
      950: '#3f0e0e',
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
      950: '#0a2517',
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
      950: '#431d04',
    }),
  },

  /** Escala de 4 px. A chave é o multiplicador: `space.4` = 16 px. */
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

  /** Quanto maior a superfície, maior o raio: marcação (sm), controle (md), contêiner (lg). */
  radius: {
    none: px(0),
    sm: px(6),
    md: px(12),
    lg: px(20),
    full: px(9999),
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
    },
    lineHeight: {
      tight: { $value: 1.25, $type: 'number' },
      normal: { $value: 1.5, $type: 'number' },
      relaxed: { $value: 1.75, $type: 'number' },
    },
  },

  duration: {
    /** Mudança de estado: cor, borda. */
    fast: ms(120),
    /** Mudança de posição, entrada e saída. */
    normal: ms(160),
  },

  easing: {
    /** Começa rápido e assenta devagar: a resposta parece imediata. */
    standard: { $value: [0.3, 0.7, 0.2, 1], $type: 'cubicBezier' },
  },
} satisfies TokenGroup;
