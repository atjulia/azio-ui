import type { Meta, StoryObj } from '@storybook/react-vite';
import { Team } from './Team';

/** Os componentes juntos, em uma página completa. O código está em `apps/docs/src/examples/Team.tsx`. */
const meta = {
  title: 'Exemplos/Equipe',
  component: Team,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Team>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
