import { resolve } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  // Component stories live next to the component; general docs (Foundations) live here.
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.tsx',
    '../../../packages/react/src/**/*.stories.tsx',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  // Examples import `@azio-ui/react` the way a consumer of the package does, but from the source:
  // changes show up right away, without a build.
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
