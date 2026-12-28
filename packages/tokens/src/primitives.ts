import type { ColorValue, ShadowLayer, TokenGroup, TokenOf } from './types.ts';

/**
 * Primitivos: a paleta e as escalas brutas. Componentes NUNCA consomem cores primitivas
 * diretamente — apenas tokens semânticos (ver `semantic.ts`). É isso que permite temas.
 */

/** `#rrggbb` → valor de cor do DTCG. */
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
/** Sombra vertical: a luz vem sempre de cima. */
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
    /** Película sobre a página enquanto um diálogo está aberto. */
    scrim: color('#0a0a0c', 0.5),
    /** Contorno translúcido: acompanha qualquer fundo sem virar uma linha marcada. */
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
    // Só os passos que as categorias usam.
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

  /** Uma camada curta firma o contorno; a longa dá a distância. */
  shadow: {
    soft: {
      $value: [shadowLayer(1, 2, 0, 0.06), shadowLayer(8, 24, -6, 0.16)],
      $type: 'shadow',
    },
    /** Sobre fundo escuro, a sombra só aparece se for bem mais forte. */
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
    /** Mudança de estado: cor, borda. */
    fast: ms(120),
    /** Mudança de posição, entrada e saída. */
    normal: ms(160),
    /** Movimento com `easing.spring`, que precisa de tempo para assentar. */
    slow: ms(240),
  },

  easing: {
    /** Começa rápido e assenta devagar: a resposta parece imediata. */
    standard: { $value: [0.3, 0.7, 0.2, 1], $type: 'cubicBezier' },
    /** Passa um pouco do ponto e volta. Só em peças pequenas que respondem a um toque. */
    spring: { $value: [0.34, 1.56, 0.64, 1], $type: 'cubicBezier' },
  },
} satisfies TokenGroup;
