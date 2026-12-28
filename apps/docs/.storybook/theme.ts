import { primitives, resolveTokens, themes } from '@azio-ui/tokens';
import type { ColorValue } from '@azio-ui/tokens';
import { create } from 'storybook/theming';

/** The "Tema" option in the toolbar: `system`, `light` or `dark`. */
export const isDark = (theme: unknown) =>
  theme === 'dark' ||
  (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);

/** Storybook manipulates colors in JS, so it gets the final values instead of the CSS vars. */
function fromTokens(base: 'light' | 'dark') {
  const tokens = resolveTokens(themes[base], primitives);
  const color = (path: string) => (tokens[`color.${path}`] as ColorValue).hex;

  return create({
    base,
    brandTitle: 'Azio',
    colorPrimary: color('bg.accent'),
    colorSecondary: color('bg.accent'),
    appBg: color('bg.canvas'),
    appContentBg: color('bg.canvas'),
    appPreviewBg: color('bg.canvas'),
    appHoverBg: color('bg.neutral.default'),
    appBorderColor: color('border.default'),
    textColor: color('text.default'),
    textMutedColor: color('text.subtle'),
    barBg: color('bg.canvas'),
    barTextColor: color('text.subtle'),
    barHoverColor: color('text.accent'),
    barSelectedColor: color('text.accent'),
    inputBg: color('bg.surface'),
    inputBorder: color('border.strong'),
    inputTextColor: color('text.default'),
  });
}

const storybookThemes = { light: fromTokens('light'), dark: fromTokens('dark') };

/** Theme of the Storybook interface that matches the Azio theme. */
export const storybookTheme = (theme: unknown) => storybookThemes[isDark(theme) ? 'dark' : 'light'];
