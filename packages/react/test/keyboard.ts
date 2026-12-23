import { server, userEvent } from 'vitest/browser';

/** Tab de verdade. No macOS, e só nele, o Safari só para em botões com Option. */
export const pressTab = () =>
  userEvent.keyboard(
    server.browser === 'webkit' && server.platform === 'darwin' ? '{Alt>}{Tab}{/Alt}' : '{Tab}',
  );
