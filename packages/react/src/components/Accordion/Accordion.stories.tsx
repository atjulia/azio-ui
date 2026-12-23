import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionContent, AccordionItem, AccordionTitle } from './Accordion.js';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { exclusive: false },
  render: (args) => (
    <Accordion {...args} style={{ maxInlineSize: '32rem' }}>
      <AccordionItem open>
        <AccordionTitle>Como cancelo a assinatura?</AccordionTitle>
        <AccordionContent>
          Em Configurações, abra Plano e escolha Cancelar. O acesso continua até o fim do período já
          pago.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Posso trocar de plano?</AccordionTitle>
        <AccordionContent>
          Sim, a qualquer momento. A diferença aparece na próxima fatura.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Quais são as formas de pagamento?</AccordionTitle>
        <AccordionContent>Cartão de crédito, boleto e Pix.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Abrir um item fecha os outros. */
export const Exclusive: Story = { args: { exclusive: true } };
