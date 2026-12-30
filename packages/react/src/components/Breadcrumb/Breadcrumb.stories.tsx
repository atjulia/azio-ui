import type { Meta, StoryObj } from '@storybook/react-vite';
import { Ellipsis, House } from 'lucide-react';
import { Menu, MenuItem, MenuList, MenuTrigger } from '../Menu/index.js';
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb.js';

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  subcomponents: { BreadcrumbItem },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { label: 'Você está aqui' },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Com um roteador, use `render={(props) => <RouterLink {...props} to="/projetos" />}`. */
export const Default: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbItem href="#inicio">Início</BreadcrumbItem>
      <BreadcrumbItem href="#projetos">Projetos</BreadcrumbItem>
      <BreadcrumbItem current>Site novo</BreadcrumbItem>
    </Breadcrumb>
  ),
};

/** Ícone junto do texto ou, com `aria-label`, no lugar dele. */
export const WithIcon: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbItem href="#inicio" aria-label="Início">
        <House size={16} aria-hidden="true" />
      </BreadcrumbItem>
      <BreadcrumbItem href="#projetos">Projetos</BreadcrumbItem>
      <BreadcrumbItem current>Site novo</BreadcrumbItem>
    </Breadcrumb>
  ),
};

/** Em um caminho longo, um `Menu` agrupa os níveis do meio. O começo e o fim continuam visíveis. */
export const LongPath: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbItem href="#inicio">Início</BreadcrumbItem>
      <BreadcrumbItem
        render={() => (
          <Menu>
            <MenuTrigger
              size="sm"
              variant="ghost"
              style={{ paddingInline: 'var(--azio-space-2)' }}
              aria-label="Mostrar os outros níveis"
            >
              <Ellipsis size={16} aria-hidden="true" />
            </MenuTrigger>
            <MenuList>
              <MenuItem onClick={() => (location.hash = 'projetos')}>Projetos</MenuItem>
              <MenuItem onClick={() => (location.hash = 'site')}>Site novo</MenuItem>
            </MenuList>
          </Menu>
        )}
      />
      <BreadcrumbItem href="#conteudo">Conteúdo</BreadcrumbItem>
      <BreadcrumbItem current>Página de apresentação</BreadcrumbItem>
    </Breadcrumb>
  ),
};

/** Quando não usar: com um nível só, ou no lugar da navegação principal (`AppShell`). */
export const WhenNotToUse: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbItem current>Início</BreadcrumbItem>
    </Breadcrumb>
  ),
};
