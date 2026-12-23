import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * No macOS, o Firefox cria pastas no diretório do usuário mesmo com um perfil temporário. Com um
 * diretório próprio, os testes não tocam no Firefox pessoal nem dependem de permissão para isso.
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
      // Todo o CSS dos componentes sai num único arquivo: `@azio-ui/react/styles.css`.
      cssFileName: 'styles',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        // Um arquivo por módulo: tree-shaking previsível no consumidor.
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
  test: {
    coverage: {
      // O V8 só mede o Chromium; o Istanbul soma os unitários e os três navegadores.
      provider: 'istanbul',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.stories.tsx', '**/*.test.tsx', '**/index.ts'],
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
        // O que só existe no navegador: foco, teclado, camada superior, layout e contraste.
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
