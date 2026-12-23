import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.js';
import { Toaster } from './Toaster.js';
import { toast } from './toastStore.js';

/**
 * Mensagem temporária. O `Toaster` fica uma vez na raiz da aplicação; `toast()` é chamado de
 * qualquer lugar. Troque a posição nos controles.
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
      <Toaster {...args} />
    </div>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
