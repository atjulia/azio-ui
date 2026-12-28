import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.js';
import { Link } from './Link.js';

const meta = {
  title: 'Components/Link',
  component: Link,
  tags: ['autodocs'],
  args: { href: '#ajuda', children: 'Central de ajuda' },
  argTypes: { render: { control: false } },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InText: Story = {
  render: () => (
    <p style={{ margin: 0, maxInlineSize: '24rem' }}>
      Ao continuar, você concorda com os <Link href="#termos">termos de uso</Link> e com a{' '}
      <Link href="#privacidade">política de privacidade</Link>.
    </p>
  ),
};

/** Quando não usar: se clicar faz algo em vez de levar a outro lugar, use `Button`. */
export const WhenNotToUse: Story = {
  render: () => <Button variant="ghost">Desfazer</Button>,
};
