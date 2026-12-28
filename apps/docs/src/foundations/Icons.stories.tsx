import { Button, Menu, MenuItem, MenuList, MenuTrigger, Tooltip } from '@azio-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Archive, Download, Link, Plus, Settings } from 'lucide-react';

const meta = {
  title: 'Foundations/Ícones',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithText: Story = {
  name: 'Com texto',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-3)' }}>
      <Button>
        <Plus /> Novo projeto
      </Button>
      <Button variant="secondary">
        <Download /> Exportar
      </Button>
      <Menu>
        <MenuTrigger>Mais ações</MenuTrigger>
        <MenuList>
          <MenuItem>
            <Link /> Copiar link
          </MenuItem>
          <MenuItem>
            <Archive /> Arquivar
          </MenuItem>
        </MenuList>
      </Menu>
    </div>
  ),
};

export const IconOnly: Story = {
  name: 'Só ícone',
  render: () => (
    <Tooltip content="Configurações" type="label">
      <Button variant="ghost">
        <Settings />
      </Button>
    </Tooltip>
  ),
};
