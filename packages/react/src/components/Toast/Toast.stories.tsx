import type { Meta, StoryObj } from '@storybook/react-vite';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '../Drawer/index.js';
import { IconButton } from '../IconButton/index.js';
import { List, ListRow, ListRowTitle } from '../List/index.js';
import { Toaster } from './Toaster.js';
import { toast } from './toastStore.js';

/**
 * Mensagem temporária. O `Toaster` fica uma vez na raiz da aplicação; `toast()` é chamado de
 * qualquer lugar. Troque a posição nos controles.
 *
 * Some em 5 segundos, também quando tem uma ação, e a contagem para com o ponteiro ou o foco nele. O que a ação faz
 * precisa existir em outro lugar da tela. Para o que a pessoa não pode perder, use `persistent`.
 *
 * Com um `Dialog` ou um `Drawer` aberto, os Toasts vão para dentro dele. Veja o exemplo "Com um painel aberto".
 */
const meta = {
  title: 'Components/Toast',
  component: Toaster,
  tags: ['autodocs'],
  args: { label: 'Notificações', closeLabel: 'Fechar', position: 'bottom-end' },
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top-start',
        'top-center',
        'top-end',
        'bottom-start',
        'bottom-center',
        'bottom-end',
      ],
    },
  },
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-3)' }}>
      <Button variant="secondary" onClick={() => toast('Link copiado.')}>
        Neutro
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast('Alterações salvas.', { variant: 'success' })}
      >
        Sucesso
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast('Você está sem conexão.', { variant: 'warning' })}
      >
        Atenção
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast('Não foi possível enviar o convite.', { variant: 'danger' })}
      >
        Perigo
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast('Projeto arquivado.', {
            action: { label: 'Desfazer', onClick: () => toast('Projeto restaurado.') },
          })
        }
      >
        Com ação
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast('A gravação parou: não há mais espaço.', { variant: 'danger', persistent: true })
        }
      >
        Até ser fechado
      </Button>
      <Toaster {...args} />
    </div>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const guests = ['Ana Souza', 'Bruno Lima', 'Carla Dias'];

/**
 * Com um `Dialog` ou um `Drawer` aberto, os Toasts vão para dentro dele: é o único lugar que recebe clique, foco e
 * leitor de tela. No `Drawer`, ficam acima dos botões do rodapé.
 */
export const InDrawer: Story = {
  // A second Toaster on the same page would show everything twice.
  tags: ['!autodocs'],
  parameters: { docs: { story: { inline: false, iframeHeight: 560 } } },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [names, setNames] = useState(guests);
    const remove = (name: string) => {
      setNames((current) => current.filter((other) => other !== name));
      toast(`${name} saiu da lista.`, {
        action: {
          label: 'Desfazer',
          onClick: () =>
            setNames((current) =>
              guests.filter((guest) => guest === name || current.includes(guest)),
            ),
        },
      });
    };

    return (
      <>
        <Button onClick={() => setOpen(true)}>Ver convidados</Button>
        <Drawer open={open} onClose={() => setOpen(false)} size="sm">
          <DrawerHeader>
            <DrawerTitle>Convidados</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <List aria-label="Convidados">
              {names.map((name) => (
                <ListRow
                  key={name}
                  end={
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label={`Remover ${name}`}
                      onClick={() => remove(name)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </IconButton>
                  }
                >
                  <ListRowTitle>{name}</ListRowTitle>
                </ListRow>
              ))}
            </List>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose>Fechar</DrawerClose>
          </DrawerFooter>
        </Drawer>
        <Toaster {...args} />
      </>
    );
  },
};
