import type { Meta, StoryObj } from '@storybook/react-vite';
import { Folder, House, Inbox, UserPlus } from 'lucide-react';
import { Button } from '../Button/Button.js';
import { NavGroup, NavItem, NavSubmenu } from './NavItem.js';

const meta = {
  title: 'Components/NavItem',
  component: NavItem,
  subcomponents: { NavSubmenu, NavGroup },
  tags: ['autodocs'],
  args: { href: '#mensagens', icon: <Inbox />, children: 'Mensagens' },
  argTypes: { icon: { control: false }, render: { control: false } },
  decorators: [
    (Story) => (
      <ul
        style={{
          inlineSize: '14rem',
          margin: 0,
          padding: 0,
          listStyle: 'none',
          fontFamily: 'var(--azio-font-family-sans)',
          fontSize: 'var(--azio-font-size-sm)',
        }}
      >
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<typeof NavItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Current: Story = { args: { icon: <House />, children: 'Início', current: true } };

export const WithCount: Story = { args: { count: 3 } };

/** Abre outros itens embaixo. Comece com `defaultOpen` quando a página atual estiver dentro. */
export const Submenu: Story = {
  render: () => (
    <NavSubmenu icon={<Folder />} label="Projetos" defaultOpen>
      <NavItem href="#site" current>
        Site novo
      </NavItem>
      <NavItem href="#aplicativo" count={2}>
        Aplicativo
      </NavItem>
    </NavSubmenu>
  ),
};

export const Group: Story = {
  render: () => (
    <NavGroup label="Trabalho">
      <NavItem href="#inicio" icon={<House />}>
        Início
      </NavItem>
      <NavItem href="#mensagens" icon={<Inbox />}>
        Mensagens
      </NavItem>
    </NavGroup>
  ),
};

/** Quando não usar: um item leva a uma página. Para fazer algo, use `Button`. */
export const WhenNotToUse: Story = {
  decorators: [(Story) => <Story />],
  render: () => (
    <li>
      <Button variant="secondary">
        <UserPlus />
        Convidar pessoa
      </Button>
    </li>
  ),
};
