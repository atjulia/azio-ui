import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Stories de componentes ficam junto do componente; docs gerais (Foundations) ficam aqui.
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.tsx',
    '../../../packages/react/src/**/*.stories.tsx',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
};

export default config;
