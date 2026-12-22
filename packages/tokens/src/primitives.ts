import type { Token, TokenGroup } from './types.ts';

/**
 * Primitivos: a paleta e as escalas brutas. Componentes NUNCA consomem primitivos
 * diretamente — apenas tokens semânticos (ver `semantic.ts`). É isso que permite temas.
 */

const color = (value: string): Token => ({ $value: value, $type: 'color' });
const dimension = (value: number | string): Token => ({ $value: value, $type: 'dimension' });

const scale = (values: Record<string, string>): TokenGroup =>
  Object.fromEntries(Object.entries(values).map(([step, value]) => [step, color(value)]));

export const primitives = {
  color: {
    white: color('#ffffff'),
    black: color('#000000'),
    /** Película sobre a página enquanto um diálogo está aberto. */
    scrim: color('rgb(18 20 23 / 0.6)'),
    neutral: scale({
      50: '#f7f8fa',
      100: '#eef0f3',
      200: '#dde1e6',
      300: '#c3c9d1',
      400: '#9aa2ad',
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
    0: dimension(0),
    1: dimension(4),
    2: dimension(8),
    3: dimension(12),
    4: dimension(16),
    5: dimension(20),
    6: dimension(24),
    8: dimension(32),
    10: dimension(40),
    12: dimension(48),
    16: dimension(64),
  },

  radius: {
    none: dimension(0),
    sm: dimension(4),
    md: dimension(6),
    lg: dimension(8),
    xl: dimension(12),
    full: dimension('9999px'),
  },

  font: {
    family: {
      sans: {
        $value: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        $type: 'fontFamily',
      },
      mono: {
        $value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
        $type: 'fontFamily',
      },
    },
    size: {
      xs: dimension(12),
      sm: dimension(14),
      md: dimension(16),
      lg: dimension(18),
      xl: dimension(20),
      '2xl': dimension(24),
      '3xl': dimension(30),
      '4xl': dimension(36),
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

  /** Em milissegundos. */
  duration: {
    fast: { $value: 100, $type: 'duration' },
    normal: { $value: 200, $type: 'duration' },
    slow: { $value: 300, $type: 'duration' },
  },

  shadow: {
    sm: { $value: '0 1px 2px 0 rgb(18 20 23 / 0.08)', $type: 'shadow' },
    md: {
      $value: '0 4px 8px -2px rgb(18 20 23 / 0.12), 0 2px 4px -2px rgb(18 20 23 / 0.08)',
      $type: 'shadow',
    },
    lg: {
      $value: '0 12px 24px -6px rgb(18 20 23 / 0.16), 0 4px 8px -4px rgb(18 20 23 / 0.08)',
      $type: 'shadow',
    },
  },
} satisfies TokenGroup;
