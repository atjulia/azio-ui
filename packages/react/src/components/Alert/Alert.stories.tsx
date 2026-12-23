import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Alert, AlertTitle } from './Alert.js';

const meta = {
  title: 'Components/Alert',
  component: Alert,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { children: 'Os relatórios são atualizados toda noite.' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'success', 'warning', 'danger'] },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)', maxInlineSize: '32rem' }}>
      <Alert>
        <AlertTitle>Relatórios atualizados toda noite</AlertTitle>
        As vendas de hoje aparecem amanhã.
      </Alert>
      <Alert variant="success">
        <AlertTitle>Pagamento confirmado</AlertTitle>
        Enviamos o recibo para o seu e-mail.
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Seu plano vence amanhã</AlertTitle>
        Renove para não perder o acesso aos relatórios.
      </Alert>
      <Alert variant="danger">
        <AlertTitle>Não foi possível sincronizar</AlertTitle>
        Confira a conexão e tente de novo.
      </Alert>
    </div>
  ),
};

/** O elemento com `role="status"` já está na página; só o conteúdo dele muda. */
export const AfterAction: Story = {
  render: () => {
    function Example() {
      const [saved, setSaved] = useState(false);
      return (
        <div style={{ display: 'grid', gap: 'var(--azio-space-3)', maxInlineSize: '32rem' }}>
          <Button style={{ justifySelf: 'start' }} onClick={() => setSaved(true)}>
            Salvar
          </Button>
          <div role="status">{saved && <Alert variant="success">Alterações salvas.</Alert>}</div>
        </div>
      );
    }
    return <Example />;
  },
};
