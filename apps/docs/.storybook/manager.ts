import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { storybookTheme } from './theme.ts';

/** The Storybook interface follows the theme chosen for the components. */
addons.register('azio/theme', (api) => {
  const sync = ({ globals }: { globals: Record<string, unknown> }) =>
    api.setOptions({ theme: storybookTheme(globals['theme']) });
  api.on(SET_GLOBALS, sync);
  api.on(GLOBALS_UPDATED, sync);
});
