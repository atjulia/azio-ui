import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.js';
import { Link } from '../Link/Link.js';
import { Separator } from './Separator.js';

const meta = {
  title: 'Components/Separator',
  component: Separator,
  tags: ['autodocs'],
  argTypes: {
    children: { control: 'text' },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '20rem', maxInlineSize: '100%' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Não tem margem: o espaço vem do `gap` de onde ele está. */
export const Default: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <span>Dados da conta</span>
      <Separator {...args} />
      <span>Preferências</span>
    </div>
  ),
};

/** Um texto curto no meio, lido normalmente pelo leitor de tela. */
export const WithText: Story = {
  args: { children: 'ou' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <Button>Entrar com e-mail</Button>
      <Separator {...args} />
      <Button variant="secondary">Criar uma conta</Button>
    </div>
  ),
};

/** Entre itens lado a lado, em um contêiner `flex` ou `grid`. Aqui é só visual: são links separados. */
export const Vertical: Story = {
  args: { orientation: 'vertical', decorative: true },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
      <Link href="#ajuda">Ajuda</Link>
      <Separator {...args} />
      <Link href="#privacidade">Privacidade</Link>
      <Separator {...args} />
      <Link href="#termos">Termos</Link>
    </div>
  ),
};

/** Quando não usar: títulos e espaço já separam as seções. Linhas demais deixam a tela pesada. */
export const WhenNotToUse: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-6)' }}>
      {['Perfil', 'Segurança'].map((title) => (
        <section key={title}>
          <h3 style={{ margin: 0, fontSize: 'var(--azio-font-size-md)' }}>{title}</h3>
          <span>O espaço já mostra onde começa cada seção.</span>
        </section>
      ))}
    </div>
  ),
};
