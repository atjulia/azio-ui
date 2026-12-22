import type { TokenAlias, TokenGroup, TokenOf } from './types.ts';

/**
 * Tokens semânticos: descrevem INTENÇÃO (fundo de destaque, texto secundário), não aparência.
 * São a única camada que os componentes consomem. Todo tema precisa definir exatamente as
 * mesmas chaves — garantido pelo tipo `Theme` e pelos testes.
 *
 * Ação e estado têm cores separadas: `action` (neutra) é o que se pode fazer; `accent` (azul) é
 * o que está selecionado, focado ou é link. Um botão nunca usa `accent`.
 *
 * O segmento `default` é omitido no nome da CSS var: `color.bg.action.default` →
 * `--azio-color-bg-action`.
 */

const ref = (alias: TokenAlias): TokenOf<'color'> => ({ $value: alias, $type: 'color' });

const light = {
  color: {
    bg: {
      canvas: ref('{color.neutral.50}'),
      surface: ref('{color.white}'),
      subtle: ref('{color.neutral.100}'),
      disabled: ref('{color.neutral.100}'),
      overlay: ref('{color.scrim}'),
      /** Contraste máximo com a página: informação passageira, como o Tooltip. */
      inverse: ref('{color.neutral.900}'),
      action: {
        default: ref('{color.neutral.900}'),
        hover: ref('{color.neutral.800}'),
        active: ref('{color.neutral.700}'),
      },
      // Um passo além de `subtle`: ações secundárias aparecem também sobre superfícies sutis.
      neutral: {
        default: ref('{color.neutral.200}'),
        hover: ref('{color.neutral.300}'),
        active: ref('{color.neutral.400}'),
      },
      accent: ref('{color.blue.600}'),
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
      onInverse: ref('{color.white}'),
      onAction: ref('{color.white}'),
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
      inverse: ref('{color.neutral.50}'),
      action: {
        default: ref('{color.neutral.50}'),
        hover: ref('{color.neutral.200}'),
        active: ref('{color.neutral.300}'),
      },
      neutral: {
        default: ref('{color.neutral.700}'),
        hover: ref('{color.neutral.600}'),
        active: ref('{color.neutral.800}'),
      },
      // No escuro, os preenchimentos são claros com texto escuro: destacam mais que a superfície.
      accent: ref('{color.blue.300}'),
      danger: {
        default: ref('{color.red.300}'),
        hover: ref('{color.red.200}'),
        active: ref('{color.red.100}'),
      },
    },
    text: {
      default: ref('{color.neutral.50}'),
      subtle: ref('{color.neutral.400}'),
      disabled: ref('{color.neutral.600}'),
      onInverse: ref('{color.neutral.900}'),
      onAction: ref('{color.neutral.900}'),
      onAccent: ref('{color.neutral.900}'),
      onDanger: ref('{color.red.950}'),
      accent: ref('{color.blue.300}'),
      danger: ref('{color.red.300}'),
      success: ref('{color.green.400}'),
      warning: ref('{color.amber.400}'),
    },
    border: {
      default: ref('{color.neutral.700}'),
      strong: ref('{color.neutral.450}'),
      accent: ref('{color.blue.300}'),
      focus: ref('{color.blue.300}'),
      danger: ref('{color.red.300}'),
    },
  },
};

export const themes = { light, dark } as const satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;
