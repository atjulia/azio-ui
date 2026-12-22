import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from '../Dialog/Dialog.js';
import { Tooltip } from '../Tooltip/Tooltip.js';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from './Menu.js';

const meta = {
  title: 'Components/Menu',
  component: Menu,
  subcomponents: { MenuTrigger, MenuList, MenuItem, MenuSeparator },
  tags: ['autodocs'],
  args: { children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

const onClick = fn();

export const Default: Story = {
  render: () => (
    <Menu>
      <MenuTrigger>Ações</MenuTrigger>
      <MenuList>
        <MenuItem onClick={onClick}>Renomear</MenuItem>
        <MenuItem onClick={onClick}>Duplicar</MenuItem>
        <MenuItem disabled>Mover (sem permissão)</MenuItem>
        <MenuSeparator />
        <MenuItem variant="danger" onClick={onClick}>
          Excluir
        </MenuItem>
      </MenuList>
    </Menu>
  ),
};

/** O Tooltip dá nome ao botão, e o menu precisa do próprio `aria-label`. */
export const IconTrigger: Story = {
  render: () => (
    <Menu>
      <Tooltip content="Mais ações" type="label">
        <MenuTrigger variant="ghost">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="3" cy="8" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="13" cy="8" r="1.5" />
          </svg>
        </MenuTrigger>
      </Tooltip>
      <MenuList aria-label="Mais ações" align="end">
        <MenuItem onClick={onClick}>Copiar link</MenuItem>
        <MenuItem onClick={onClick}>Arquivar</MenuItem>
      </MenuList>
    </Menu>
  ),
};

/** Ação destrutiva: o menu abre a confirmação. Ao cancelar, o foco volta ao botão do menu. */
export const OpensDialog: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Menu>
          <MenuTrigger>Projeto</MenuTrigger>
          <MenuList>
            <MenuItem onClick={onClick}>Renomear</MenuItem>
            <MenuItem variant="danger" onClick={() => setOpen(true)}>
              Excluir…
            </MenuItem>
          </MenuList>
        </Menu>
        <Dialog open={open} onClose={() => setOpen(false)} size="sm">
          <DialogTitle>Excluir projeto?</DialogTitle>
          <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
          <DialogActions>
            <DialogClose>Cancelar</DialogClose>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Excluir
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  },
};
