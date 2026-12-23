import { resolve } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  // Stories de componentes ficam junto do componente; docs gerais (Foundations) ficam aqui.
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.tsx',
    '../../../packages/react/src/**/*.stories.tsx',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  // Os exemplos importam `@azio-ui/react` como quem consome o pacote, mas com o código-fonte: as
  // mudanças aparecem na hora, sem build.
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        alias: {
          '@azio-ui/react': resolve(import.meta.dirname, '../../../packages/react/src/index.ts'),
        },
      },
    }),
};

export default config;
