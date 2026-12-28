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
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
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

const icon = (path: string) => (
  <svg
    aria-hidden="true"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
);

/** Um `<svg>` antes do texto. Use em todos os itens ou em nenhum, para os textos se alinharem. */
export const WithIcons: Story = {
  render: () => (
    <Menu>
      <MenuTrigger>Ações</MenuTrigger>
      <MenuList>
        <MenuItem onClick={onClick}>
          {icon('M3 13l.75-3L10.5 3.25l2.25 2.25L6 12.25zM9 4.75L11.25 7')}
          Renomear
        </MenuItem>
        <MenuItem onClick={onClick}>
          {icon('M6 6h7v7H6zM10 3.5V3H3v7h.5')}
          Duplicar
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="danger" onClick={onClick}>
          {icon('M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5')}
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

/** Cada item abre um diálogo. Ao fechar, o foco volta ao botão do menu. */
export const OpensDialog: Story = {
  render: function Render() {
    const [dialog, setDialog] = useState<'rename' | 'delete' | null>(null);
    const [name, setName] = useState('Projeto Aurora');
    const close = () => setDialog(null);

    return (
      <>
        <Menu>
          <MenuTrigger>{name}</MenuTrigger>
          <MenuList aria-label="Ações do projeto">
            <MenuItem onClick={() => setDialog('rename')}>Renomear…</MenuItem>
            <MenuItem variant="danger" onClick={() => setDialog('delete')}>
              Excluir…
            </MenuItem>
          </MenuList>
        </Menu>

        <Dialog open={dialog === 'rename'} onClose={close} size="sm">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setName(String(new FormData(event.currentTarget).get('nome')));
              close();
            }}
          >
            <DialogTitle>Renomear projeto</DialogTitle>
            <Field style={{ marginBlockStart: 'var(--azio-space-4)' }} required>
              <Label>Nome</Label>
              <Input name="nome" defaultValue={name} />
            </Field>
            <DialogActions>
              <DialogClose>Cancelar</DialogClose>
              <Button type="submit">Salvar</Button>
            </DialogActions>
          </form>
        </Dialog>

        <Dialog open={dialog === 'delete'} onClose={close} size="sm">
          <DialogTitle>Excluir projeto?</DialogTitle>
          <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
          <DialogActions>
            <DialogClose>Cancelar</DialogClose>
            <Button variant="danger" onClick={close}>
              Excluir
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  },
};
