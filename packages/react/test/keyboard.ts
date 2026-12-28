import { server, userEvent } from 'vitest/browser';

/** A real Tab. On macOS, and only there, Safari stops at buttons only with Option. */
export const pressTab = () =>
  userEvent.keyboard(
    server.browser === 'webkit' && server.platform === 'darwin' ? '{Alt>}{Tab}{/Alt}' : '{Tab}',
  );
