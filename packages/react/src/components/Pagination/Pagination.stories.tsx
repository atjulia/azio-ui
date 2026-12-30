import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/index.js';
import { Pagination } from './Pagination.js';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Páginas de pedidos',
    page: 5,
    pageCount: 12,
    previousLabel: 'Anterior',
    nextLabel: 'Próxima',
    getPageLabel: (page) => `Página ${page}`,
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Os botões ficam no mesmo lugar em todas as páginas. Em telas pequenas, os textos viram só setas. */
export const Default: Story = {
  render: function Render(args) {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
};

/** Com `getHref`, cada página tem um endereço, que pode ser salvo e aberto em outra aba. */
export const Links: Story = {
  args: { page: 1, getHref: (page) => `#pagina-${page}` },
};

/** Com um roteador, `render` recebe a página: `(props, page) => <Link {...props} to={…} />`. */
export const Router: Story = {
  args: {
    page: 2,
    pageCount: 3,
    render: (props, page) => (
      <a {...props} href={`#pagina-${page}`}>
        {props.children}
      </a>
    ),
  },
};

/** `siblings` muda quantas páginas aparecem de cada lado da atual. */
export const MorePages: Story = {
  args: { page: 20, pageCount: 40, siblings: 2 },
};

/** Quando não usar: nas etapas de um formulário, use `Button`, que diz o que acontece. */
export const WhenNotToUse: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      <Button variant="secondary">Voltar</Button>
      <Button>Continuar para o pagamento</Button>
    </div>
  ),
};
