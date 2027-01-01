import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * On macOS, Firefox creates folders in the user's home directory even with a temporary profile.
 * With a directory of their own, the tests do not touch the personal Firefox or need permission to.
 */
function isolatedFirefox() {
  const home = resolve(import.meta.dirname, 'node_modules/.cache/firefox-home');
  mkdirSync(join(home, 'Library/Application Support'), { recursive: true });
  mkdirSync(join(home, 'Library/Caches'), { recursive: true });
  return playwright({ launchOptions: { env: { ...process.env, CFFIXED_USER_HOME: home } } });
}

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      // All component CSS goes into a single file: `@azio-ui/react/styles.css`.
      cssFileName: 'styles',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        // One file per module: predictable tree-shaking for the consumer.
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
  test: {
    coverage: {
      // V8 only measures Chromium; Istanbul adds up the unit tests and the three browsers.
      provider: 'istanbul',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.examples.tsx', '**/*.test.tsx', '**/index.ts'],
      reporter: ['text', 'html'],
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/**/*.browser.test.tsx'],
        },
      },
      {
        // What only exists in the browser: focus, keyboard, top layer, layout and contrast.
        extends: true,
        test: {
          name: 'browser',
          setupFiles: ['./vitest.setup.ts', './vitest.browser.setup.ts'],
          include: ['src/**/*.browser.test.tsx'],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            viewport: { width: 800, height: 500 },
            instances: [
              { browser: 'chromium' },
              { browser: 'firefox', provider: isolatedFirefox() },
              { browser: 'webkit' },
            ],
          },
        },
      },
    ],
  },
});
