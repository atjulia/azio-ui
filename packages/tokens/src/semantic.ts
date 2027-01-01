import type { TokenAlias, TokenGroup, TokenOf } from './types.ts';

/**
 * Semantic tokens: they describe INTENT (accent background, secondary text), not appearance.
 * They are the only layer that components consume. Every theme has to define exactly the same
 * keys — ensured by the `Theme` type and by the tests.
 *
 * Action and state have separate colors: `action` is what people can do; `accent` is what is selected,
 * focused or a link. A button never uses `accent`. Both come from `lime`, the color of Azio. It is light:
 * the exact one is a fill with dark text on top, and on a light page `accent` needs a darker step.
 *
 * The `default` segment is omitted from the CSS var name: `color.bg.action.default` →
 * `--azio-color-bg-action`.
 */

const ref = (alias: TokenAlias): TokenOf<'color'> => ({ $value: alias, $type: 'color' });
const shadow = (alias: TokenAlias): TokenOf<'shadow'> => ({ $value: alias, $type: 'shadow' });

const light = {
  color: {
    bg: {
      canvas: ref('{color.neutral.50}'),
      surface: ref('{color.white}'),
      /** What floats above the page: Menu, the Select list, Toast. */
      floating: ref('{color.white}'),
      subtle: ref('{color.neutral.100}'),
      disabled: ref('{color.neutral.100}'),
      overlay: ref('{color.scrim}'),
      /** Maximum contrast with the page: passing information, such as the Tooltip. */
      inverse: ref('{color.neutral.900}'),
      action: {
        default: ref('{color.lime.300}'),
        hover: ref('{color.lime.400}'),
        active: ref('{color.lime.500}'),
      },
      // One step beyond `subtle`: secondary actions also appear on subtle surfaces.
      neutral: {
        default: ref('{color.neutral.150}'),
        hover: ref('{color.neutral.200}'),
        active: ref('{color.neutral.300}'),
      },
      accent: ref('{color.lime.700}'),
      success: ref('{color.green.100}'),
      warning: ref('{color.amber.100}'),
      danger: {
        default: ref('{color.red.100}'),
        hover: ref('{color.red.150}'),
        active: ref('{color.red.200}'),
      },
      /** Line or dot of a category. Not a background for text. */
      category: {
        blue: ref('{color.blue.500}'),
        cyan: ref('{color.cyan.500}'),
        teal: ref('{color.teal.500}'),
        green: ref('{color.green.500}'),
        orange: ref('{color.amber.700}'),
        pink: ref('{color.pink.500}'),
        purple: ref('{color.purple.600}'),
      },
    },
    text: {
      default: ref('{color.neutral.900}'),
      subtle: ref('{color.neutral.600}'),
      disabled: ref('{color.neutral.400}'),
      onInverse: ref('{color.white}'),
      onAction: ref('{color.neutral.900}'),
      onAccent: ref('{color.white}'),
      onSuccess: ref('{color.green.700}'),
      onWarning: ref('{color.amber.800}'),
      onDanger: ref('{color.red.600}'),
      accent: ref('{color.lime.700}'),
      danger: ref('{color.red.600}'),
      success: ref('{color.green.700}'),
      warning: ref('{color.amber.800}'),
      /** Tells subjects apart, not whether things go well or badly. No red: that is `danger`. */
      category: {
        blue: ref('{color.blue.800}'),
        cyan: ref('{color.cyan.700}'),
        teal: ref('{color.teal.700}'),
        green: ref('{color.green.700}'),
        orange: ref('{color.amber.800}'),
        pink: ref('{color.pink.700}'),
        purple: ref('{color.purple.700}'),
      },
    },
    border: {
      default: ref('{color.neutral.200}'),
      strong: ref('{color.neutral.500}'),
      accent: ref('{color.lime.700}'),
      focus: ref('{color.lime.700}'),
      danger: ref('{color.red.600}'),
      /** Decorative only: it does not have the contrast to indicate a control. */
      floating: ref('{color.hairline.dark}'),
    },
  },
  shadow: {
    floating: shadow('{shadow.soft}'),
  },
} satisfies TokenGroup;

/** Every theme has the same shape as the light theme. */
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
        default: ref('{color.lime.300}'),
        hover: ref('{color.lime.400}'),
        active: ref('{color.lime.500}'),
      },
      neutral: {
        default: ref('{color.neutral.800}'),
        hover: ref('{color.neutral.700}'),
        active: ref('{color.neutral.850}'),
      },
      accent: ref('{color.lime.300}'),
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
        purple: ref('{color.purple.500}'),
      },
    },
    text: {
      default: ref('{color.neutral.50}'),
      subtle: ref('{color.neutral.400}'),
      disabled: ref('{color.neutral.600}'),
      onInverse: ref('{color.neutral.900}'),
      onAction: ref('{color.neutral.900}'),
      onAccent: ref('{color.neutral.900}'),
      onSuccess: ref('{color.green.400}'),
      onWarning: ref('{color.amber.400}'),
      onDanger: ref('{color.red.400}'),
      accent: ref('{color.lime.300}'),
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
        purple: ref('{color.purple.300}'),
      },
    },
    border: {
      default: ref('{color.neutral.800}'),
      strong: ref('{color.neutral.550}'),
      accent: ref('{color.lime.300}'),
      focus: ref('{color.lime.300}'),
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
