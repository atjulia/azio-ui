import { server, userEvent } from 'vitest/browser';

/** Tab de verdade. No macOS, o Safari só para em botões com Option. */
export const pressTab = () =>
  userEvent.keyboard(server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}');
