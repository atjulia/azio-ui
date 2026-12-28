import { DocsContainer } from '@storybook/addon-docs/blocks';
import type { DocsContainerProps } from '@storybook/addon-docs/blocks';
import { useEffect, useState } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { storybookTheme } from './theme.ts';

const urlTheme = () =>
  /(?:^|;)theme:(\w+)/.exec(new URLSearchParams(location.search).get('globals') ?? '')?.[1] ??
  'system';

/** Applies the theme to `<html>`: documentation pages without a story need it too. */
export function applyTheme(theme: string) {
  if (theme === 'system') delete document.documentElement.dataset['theme'];
  else document.documentElement.dataset['theme'] = theme;
}

/** Documentation pages in the chosen theme. By default, Storybook always keeps them light. */
export function ThemedDocsContainer(props: DocsContainerProps) {
  const [theme, setTheme] = useState(urlTheme);

  useEffect(() => {
    applyTheme(theme);
    const onGlobals = ({ globals }: { globals: Record<string, unknown> }) =>
      setTheme(String(globals['theme'] ?? 'system'));
    const channel = addons.getChannel();
    channel.on(GLOBALS_UPDATED, onGlobals);
    return () => channel.off(GLOBALS_UPDATED, onGlobals);
  }, [theme]);

  return <DocsContainer {...props} theme={storybookTheme(theme)} />;
}
