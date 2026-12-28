import type { Meta, StoryObj } from '@storybook/react-vite';
import { Globe, Megaphone, Trash2 } from 'lucide-react';
import { fn } from 'storybook/test';
import { Badge } from '../Badge/Badge.js';
import { IconButton } from '../IconButton/IconButton.js';
import { IconTile } from '../IconTile/IconTile.js';
import { StepProgress } from '../StepProgress/StepProgress.js';
import {
  Card,
  CardButton,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
} from './Card.js';

const meta = {
  title: 'Components/Card',
  component: Card,
  subcomponents: { CardHeader, CardTitle, CardDescription, CardFooter, CardLink, CardButton },
  tags: ['autodocs'],
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '20rem', maxInlineSize: '100%' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Plano atual</CardTitle>
        <Badge variant="success">Ativo</Badge>
      </CardHeader>
      <CardDescription>Projetos sem limite e até 10 pessoas.</CardDescription>
      <CardFooter>Renova em 12 de março</CardFooter>
    </Card>
  ),
};

/** A cor separa assuntos e é só decorativa: o assunto também aparece no texto. */
export const WithColor: Story = {
  args: { color: 'blue' },
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <IconTile {...(args.color && { color: args.color })}>
          <Megaphone />
        </IconTile>
        <CardTitle>Marketing</CardTitle>
      </CardHeader>
      <CardDescription>4 projetos em andamento</CardDescription>
    </Card>
  ),
};

/** Opcional: com `gradient`, a cor também tinge o topo do cartão. */
export const WithGradient: Story = { ...WithColor, args: { color: 'blue', gradient: true } };

/**
 * O cartão inteiro abre o projeto, e o botão de excluir continua separado, com o mouse e com o
 * teclado. Use `CardLink` para ir a outra página e `CardButton` para abrir algo na mesma.
 */
export const Interactive: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <Card color="green">
        <CardHeader>
          <IconTile color="green">
            <Globe />
          </IconTile>
          <CardTitle>
            <CardLink href="#site-novo">Site novo</CardLink>
          </CardTitle>
          <IconButton size="sm" label="Excluir Site novo" onClick={fn()}>
            <Trash2 />
          </IconButton>
        </CardHeader>
        <CardDescription>Mais rápido e mais fácil de atualizar.</CardDescription>
        <StepProgress steps={[{ total: 5, done: 3 }]} />
        <CardFooter>3 de 5 tarefas · Atualizado hoje</CardFooter>
      </Card>
      <Card>
        <CardTitle>
          <CardButton onClick={fn()}>Ver detalhes da entrega</CardButton>
        </CardTitle>
        <CardDescription>Abre na mesma página.</CardDescription>
      </Card>
    </div>
  ),
};

/** Quando não usar: um texto corrido não precisa de moldura. Títulos e espaço já o separam. */
export const WhenNotToUse: Story = {
  render: () => (
    <section>
      <h2 style={{ margin: 0, fontSize: 'var(--azio-font-size-lg)' }}>Sobre o projeto</h2>
      <p>Refazer o site para ficar mais rápido e mais fácil de atualizar.</p>
    </section>
  ),
};
