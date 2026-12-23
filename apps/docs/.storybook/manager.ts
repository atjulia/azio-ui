import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { storybookTheme } from './theme.ts';

/** A interface do Storybook acompanha o tema escolhido para os componentes. */
addons.register('azio/theme', (api) => {
  const sync = ({ globals }: { globals: Record<string, unknown> }) =>
    api.setOptions({ theme: storybookTheme(globals['theme']) });
  api.on(SET_GLOBALS, sync);
  api.on(GLOBALS_UPDATED, sync);
});
