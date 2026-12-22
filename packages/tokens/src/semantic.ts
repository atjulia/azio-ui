import type { Token, TokenAlias, TokenGroup } from './types.ts';

/**
 * Tokens semânticos: descrevem INTENÇÃO (fundo de destaque, texto secundário), não aparência.
 * São a única camada que os componentes consomem. Todo tema precisa definir exatamente as
 * mesmas chaves — garantido pelo tipo `Theme` e pelos testes.
 *
 * O segmento `default` é omitido no nome da CSS var: `color.bg.accent.default` →
 * `--azio-color-bg-accent`.
 */

const ref = (alias: TokenAlias): Token => ({ $value: alias, $type: 'color' });

const light = {
  color: {
    bg: {
      canvas: ref('{color.neutral.50}'),
      surface: ref('{color.white}'),
      subtle: ref('{color.neutral.100}'),
      disabled: ref('{color.neutral.100}'),
      overlay: ref('{color.scrim}'),
      neutral: {
        hover: ref('{color.neutral.100}'),
        active: ref('{color.neutral.200}'),
      },
      accent: {
        default: ref('{color.blue.600}'),
        hover: ref('{color.blue.700}'),
        active: ref('{color.blue.800}'),
      },
      danger: {
        default: ref('{color.red.600}'),
        hover: ref('{color.red.700}'),
        active: ref('{color.red.800}'),
      },
    },
    text: {
      default: ref('{color.neutral.900}'),
      subtle: ref('{color.neutral.600}'),
      disabled: ref('{color.neutral.400}'),
      onAccent: ref('{color.white}'),
      onDanger: ref('{color.white}'),
      accent: ref('{color.blue.600}'),
      danger: ref('{color.red.600}'),
      success: ref('{color.green.700}'),
      warning: ref('{color.amber.800}'),
    },
    border: {
      default: ref('{color.neutral.200}'),
      strong: ref('{color.neutral.500}'),
      accent: ref('{color.blue.600}'),
      focus: ref('{color.blue.600}'),
      danger: ref('{color.red.600}'),
    },
  },
} satisfies TokenGroup;

/** Todo tema tem a mesma forma do tema claro. */
export type Theme = typeof light;

const dark: Theme = {
  color: {
    bg: {
      canvas: ref('{color.neutral.950}'),
      surface: ref('{color.neutral.900}'),
      subtle: ref('{color.neutral.800}'),
      disabled: ref('{color.neutral.800}'),
      overlay: ref('{color.scrim}'),
      neutral: {
        hover: ref('{color.neutral.800}'),
        active: ref('{color.neutral.700}'),
      },
      accent: {
        // No escuro o hover escurece em vez de clarear: `blue.500` com texto branco
        // fica abaixo de 4.5:1.
        default: ref('{color.blue.600}'),
        hover: ref('{color.blue.700}'),
        active: ref('{color.blue.800}'),
      },
      danger: {
        default: ref('{color.red.600}'),
        hover: ref('{color.red.700}'),
        active: ref('{color.red.800}'),
      },
    },
    text: {
      default: ref('{color.neutral.50}'),
      subtle: ref('{color.neutral.400}'),
      disabled: ref('{color.neutral.600}'),
      onAccent: ref('{color.white}'),
      onDanger: ref('{color.white}'),
      accent: ref('{color.blue.400}'),
      danger: ref('{color.red.400}'),
      success: ref('{color.green.400}'),
      warning: ref('{color.amber.400}'),
    },
    border: {
      default: ref('{color.neutral.800}'),
      strong: ref('{color.neutral.500}'),
      // Mais claro que `bg.accent`: o preenchimento sozinho não chega a 3:1 sobre o fundo escuro.
      accent: ref('{color.blue.400}'),
      focus: ref('{color.blue.400}'),
      danger: ref('{color.red.400}'),
    },
  },
};

export const themes = { light, dark } as const satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;
