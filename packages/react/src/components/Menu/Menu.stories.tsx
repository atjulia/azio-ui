import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Ellipsis, Monitor, Moon, Pencil, Sun, Trash2 } from 'lucide-react';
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
import {
  Menu,
  MenuItem,
  MenuList,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from './Menu.js';

const meta = {
  title: 'Components/Menu',
  component: Menu,
  subcomponents: {
    MenuTrigger,
    MenuList,
    MenuItem,
    MenuRadioGroup,
    MenuRadioItem,
    MenuSeparator,
  },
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

/** O ícone vem antes do texto. Use em todos os itens ou em nenhum, para os textos se alinharem. */
export const WithIcons: Story = {
  render: () => (
    <Menu>
      <MenuTrigger>Ações</MenuTrigger>
      <MenuList>
        <MenuItem onClick={onClick}>
          <Pencil />
          Renomear
        </MenuItem>
        <MenuItem onClick={onClick}>
          <Copy />
          Duplicar
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="danger" onClick={onClick}>
          <Trash2 />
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
          <Ellipsis />
        </MenuTrigger>
      </Tooltip>
      <MenuList aria-label="Mais ações" align="end">
        <MenuItem onClick={onClick}>Copiar link</MenuItem>
        <MenuItem onClick={onClick}>Arquivar</MenuItem>
      </MenuList>
    </Menu>
  ),
};

const statuses: Record<string, string> = {
  planned: 'Planejado',
  active: 'Em andamento',
  paused: 'Pausado',
  done: 'Concluído',
};

/**
 * Uma escolha que vale na hora: a opção atual vem marcada e, pelo teclado, o menu abre nela. Para um campo de
 * formulário, use `Select` ou `RadioGroup`.
 */
export const Options: Story = {
  render: function Render() {
    const [status, setStatus] = useState('active');
    return (
      <Menu>
        <MenuTrigger>{statuses[status]}</MenuTrigger>
        <MenuList aria-label="Situação">
          <MenuRadioGroup value={status} onValueChange={setStatus}>
            {Object.entries(statuses).map(([value, name]) => (
              <MenuRadioItem key={value} value={value}>
                {name}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuList>
      </Menu>
    );
  },
};

/** Junto de ações, `label` diz o que as opções mudam. */
export const OptionsWithActions: Story = {
  render: function Render() {
    const [theme, setTheme] = useState('system');
    return (
      <Menu>
        <MenuTrigger>Minha conta</MenuTrigger>
        <MenuList>
          <MenuItem onClick={onClick}>Editar perfil</MenuItem>
          <MenuSeparator />
          <MenuRadioGroup label="Tema" value={theme} onValueChange={setTheme}>
            <MenuRadioItem value="light">
              <Sun />
              Claro
            </MenuRadioItem>
            <MenuRadioItem value="dark">
              <Moon />
              Escuro
            </MenuRadioItem>
            <MenuRadioItem value="system">
              <Monitor />
              Igual ao sistema
            </MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem onClick={onClick}>Sair</MenuItem>
        </MenuList>
      </Menu>
    );
  },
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
