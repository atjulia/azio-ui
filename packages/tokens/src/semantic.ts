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
const shadow = (alias: TokenAlias): TokenOf<'shadow'> => ({ $value: alias, $type: 'shadow' });

const light = {
  color: {
    bg: {
      canvas: ref('{color.neutral.50}'),
      surface: ref('{color.white}'),
      /** O que flutua sobre a página: Menu, lista do Select, Toast. */
      floating: ref('{color.white}'),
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
        default: ref('{color.neutral.150}'),
        hover: ref('{color.neutral.200}'),
        active: ref('{color.neutral.300}'),
      },
      accent: ref('{color.blue.600}'),
      success: ref('{color.green.100}'),
      warning: ref('{color.amber.100}'),
      danger: {
        default: ref('{color.red.100}'),
        hover: ref('{color.red.150}'),
        active: ref('{color.red.200}'),
      },
      /** Traço ou ponto de uma categoria. Não é fundo para texto. */
      category: {
        blue: ref('{color.blue.500}'),
        cyan: ref('{color.cyan.500}'),
        teal: ref('{color.teal.500}'),
        green: ref('{color.green.500}'),
        orange: ref('{color.amber.700}'),
        pink: ref('{color.pink.500}'),
      },
    },
    text: {
      default: ref('{color.neutral.900}'),
      subtle: ref('{color.neutral.600}'),
      disabled: ref('{color.neutral.400}'),
      onInverse: ref('{color.white}'),
      onAction: ref('{color.white}'),
      onAccent: ref('{color.white}'),
      onSuccess: ref('{color.green.700}'),
      onWarning: ref('{color.amber.800}'),
      onDanger: ref('{color.red.600}'),
      accent: ref('{color.blue.600}'),
      danger: ref('{color.red.600}'),
      success: ref('{color.green.700}'),
      warning: ref('{color.amber.800}'),
      /** Distingue assuntos, sem dizer se algo vai bem ou mal. Sem vermelho, que é de `danger`. */
      category: {
        blue: ref('{color.blue.800}'),
        cyan: ref('{color.cyan.700}'),
        teal: ref('{color.teal.700}'),
        green: ref('{color.green.700}'),
        orange: ref('{color.amber.800}'),
        pink: ref('{color.pink.700}'),
      },
    },
    border: {
      default: ref('{color.neutral.200}'),
      strong: ref('{color.neutral.500}'),
      accent: ref('{color.blue.600}'),
      focus: ref('{color.blue.600}'),
      danger: ref('{color.red.600}'),
      /** Só decorativo: não tem contraste para indicar um controle. */
      floating: ref('{color.hairline.dark}'),
    },
  },
  shadow: {
    floating: shadow('{shadow.soft}'),
  },
} satisfies TokenGroup;

/** Todo tema tem a mesma forma do tema claro. */
export type Theme = typeof light;

const dark: Theme = {
  color: {
    bg: {
      canvas: ref('{color.neutral.950}'),
      surface: ref('{color.neutral.900}'),
      floating: ref('{color.neutral.850}'),
      subtle: ref('{color.neutral.850}'),
      disabled: ref('{color.neutral.850}'),
      overlay: ref('{color.scrim}'),
      inverse: ref('{color.neutral.50}'),
      action: {
        default: ref('{color.neutral.50}'),
        hover: ref('{color.neutral.200}'),
        active: ref('{color.neutral.300}'),
      },
      neutral: {
        default: ref('{color.neutral.800}'),
        hover: ref('{color.neutral.700}'),
        active: ref('{color.neutral.850}'),
      },
      accent: ref('{color.blue.500}'),
      success: ref('{color.green.950}'),
      warning: ref('{color.amber.950}'),
      danger: {
        default: ref('{color.red.950}'),
        hover: ref('{color.red.900}'),
        active: ref('{color.red.850}'),
      },
      category: {
        blue: ref('{color.blue.500}'),
        cyan: ref('{color.cyan.400}'),
        teal: ref('{color.teal.400}'),
        green: ref('{color.green.500}'),
        orange: ref('{color.amber.600}'),
        pink: ref('{color.pink.400}'),
      },
    },
    text: {
      default: ref('{color.neutral.50}'),
      subtle: ref('{color.neutral.400}'),
      disabled: ref('{color.neutral.600}'),
      onInverse: ref('{color.neutral.900}'),
      onAction: ref('{color.neutral.900}'),
      onAccent: ref('{color.white}'),
      onSuccess: ref('{color.green.400}'),
      onWarning: ref('{color.amber.400}'),
      onDanger: ref('{color.red.400}'),
      accent: ref('{color.blue.400}'),
      danger: ref('{color.red.400}'),
      success: ref('{color.green.400}'),
      warning: ref('{color.amber.400}'),
      category: {
        blue: ref('{color.blue.400}'),
        cyan: ref('{color.cyan.300}'),
        teal: ref('{color.teal.300}'),
        green: ref('{color.green.400}'),
        orange: ref('{color.amber.400}'),
        pink: ref('{color.pink.300}'),
      },
    },
    border: {
      default: ref('{color.neutral.800}'),
      strong: ref('{color.neutral.550}'),
      accent: ref('{color.blue.500}'),
      focus: ref('{color.blue.400}'),
      danger: ref('{color.red.400}'),
      floating: ref('{color.hairline.light}'),
    },
  },
  shadow: {
    floating: shadow('{shadow.deep}'),
  },
};

export const themes = { light, dark } as const satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;
