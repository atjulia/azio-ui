import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Ellipsis, Inbox } from 'lucide-react';
import { Badge } from '../Badge/index.js';
import { Button } from '../Button/index.js';
import { Card, CardHeader, CardTitle } from '../Card/index.js';
import { Checkbox } from '../Checkbox/index.js';
import { EmptyState } from '../EmptyState/index.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from '../Menu/index.js';
import { Pagination } from '../Pagination/index.js';
import { Skeleton } from '../Skeleton/index.js';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from './Table.js';

const meta = {
  title: 'Components/Table',
  component: Table,
  subcomponents: {
    TableHeader,
    TableBody,
    TableFooter,
    TableRow,
    TableHeaderCell,
    TableCell,
  },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const orders = [
  { id: '#1042', customer: 'Ana Souza', date: '2026-12-22', status: 'Pago', total: 1280 },
  { id: '#1041', customer: 'Bruno Lima', date: '2026-12-21', status: 'Pendente', total: 349.9 },
  { id: '#1040', customer: 'Carla Dias', date: '2026-12-19', status: 'Pago', total: 86.5 },
  { id: '#1039', customer: 'Diego Alves', date: '2026-12-18', status: 'Cancelado', total: 2150 },
];

const statusVariant = { Pago: 'success', Pendente: 'warning', Cancelado: 'neutral' } as const;

const money = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const date = (value: string) => value.split('-').reverse().join('/');

function Status({ value }: { value: string }) {
  return <Badge variant={statusVariant[value as keyof typeof statusVariant]}>{value}</Badge>;
}

/** O cabeçalho de cada linha é a célula que diz do que ela trata. Números ficam alinhados no fim. */
export const Default: Story = {
  args: { caption: 'Pedidos recentes' },
  render: (args) => (
    <Table {...args}>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Pedido</TableHeaderCell>
          <TableHeaderCell>Cliente</TableHeaderCell>
          <TableHeaderCell>Data</TableHeaderCell>
          <TableHeaderCell>Situação</TableHeaderCell>
          <TableHeaderCell align="end">Total</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableHeaderCell scope="row">{order.id}</TableHeaderCell>
            <TableCell>{order.customer}</TableCell>
            <TableCell>{date(order.date)}</TableCell>
            <TableCell>
              <Status value={order.status} />
            </TableCell>
            <TableCell align="end">{money(order.total)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHeaderCell scope="row" colSpan={4}>
            Total
          </TableHeaderCell>
          <TableCell align="end">
            {money(orders.reduce((sum, order) => sum + order.total, 0))}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

type Column = 'customer' | 'date' | 'total';

/** Com `onSort`, o título vira um botão. Quem ordena as linhas e muda `sort` é a aplicação. */
export const Sorting: Story = {
  render: function Render() {
    const [sorted, setSorted] = useState<{ by: Column; ascending: boolean }>({
      by: 'date',
      ascending: false,
    });
    const rows = [...orders].sort((a, b) => {
      const [x, y] = [a[sorted.by], b[sorted.by]];
      const order = typeof x === 'number' ? x - Number(y) : x.localeCompare(String(y), 'pt-BR');
      return sorted.ascending ? order : -order;
    });
    const column = (by: Column) => ({
      sort:
        sorted.by !== by
          ? ('none' as const)
          : sorted.ascending
            ? ('ascending' as const)
            : ('descending' as const),
      onSort: () => setSorted({ by, ascending: sorted.by === by ? !sorted.ascending : true }),
    });
    return (
      <Table caption="Pedidos" captionHidden>
        <TableHeader>
          <TableRow>
            <TableHeaderCell {...column('customer')}>Cliente</TableHeaderCell>
            <TableHeaderCell {...column('date')}>Data</TableHeaderCell>
            <TableHeaderCell>Situação</TableHeaderCell>
            <TableHeaderCell {...column('total')} align="end">
              Total
            </TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((order) => (
            <TableRow key={order.id}>
              <TableHeaderCell scope="row">{order.customer}</TableHeaderCell>
              <TableCell>{date(order.date)}</TableCell>
              <TableCell>
                <Status value={order.status} />
              </TableCell>
              <TableCell align="end">{money(order.total)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};

/** Seleção com `Checkbox` e ações com `Menu`. Cada um diz de qual linha é. */
export const SelectionAndActions: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string[]>(['#1041']);
    const all = selected.length === orders.length;
    return (
      <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
        <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
          <Button size="sm" variant="secondary" disabled={selected.length === 0}>
            Exportar
          </Button>
          <span role="status">{selected.length} de 4 selecionados</span>
        </div>
        <Table caption="Pedidos" captionHidden>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>
                <Checkbox
                  aria-label="Selecionar todos os pedidos"
                  checked={all}
                  indeterminate={selected.length > 0 && !all}
                  onChange={() => setSelected(all ? [] : orders.map((order) => order.id))}
                />
              </TableHeaderCell>
              <TableHeaderCell>Pedido</TableHeaderCell>
              <TableHeaderCell>Cliente</TableHeaderCell>
              <TableHeaderCell align="end">Total</TableHeaderCell>
              <TableHeaderCell align="end" labelHidden>
                Ações
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map(({ id, customer, total }) => (
              <TableRow key={id} selected={selected.includes(id)}>
                <TableCell>
                  <Checkbox
                    aria-label={`Selecionar ${id}`}
                    checked={selected.includes(id)}
                    onChange={() =>
                      setSelected((now) =>
                        now.includes(id) ? now.filter((other) => other !== id) : [...now, id],
                      )
                    }
                  />
                </TableCell>
                <TableHeaderCell scope="row">{id}</TableHeaderCell>
                <TableCell>{customer}</TableCell>
                <TableCell align="end">{money(total)}</TableCell>
                <TableCell align="end">
                  <Menu>
                    <MenuTrigger
                      size="sm"
                      variant="ghost"
                      style={{ paddingInline: 'var(--azio-space-2)' }}
                      aria-label={`Ações de ${id}`}
                    >
                      <Ellipsis size={16} aria-hidden="true" />
                    </MenuTrigger>
                    <MenuList align="end">
                      <MenuItem>Ver detalhes</MenuItem>
                      <MenuItem>Duplicar</MenuItem>
                    </MenuList>
                  </Menu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  },
};

const people = Array.from({ length: 48 }, (_, index) => ({
  name: `Pessoa ${index + 1}`,
  team: ['Design', 'Produto', 'Engenharia'][index % 3]!,
  hours: 20 + ((index * 7) % 23),
}));

/** Com uma altura em `style`, o cabeçalho fica visível. A área também rola com o teclado. */
export const FixedHeader: Story = {
  render: () => (
    <Table caption="Horas por pessoa" captionHidden size="sm" style={{ maxBlockSize: '18rem' }}>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Pessoa</TableHeaderCell>
          <TableHeaderCell>Equipe</TableHeaderCell>
          <TableHeaderCell align="end">Horas</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person) => (
          <TableRow key={person.name}>
            <TableHeaderCell scope="row">{person.name}</TableHeaderCell>
            <TableCell>{person.team}</TableCell>
            <TableCell align="end">{person.hours}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/** `variant="plain"` tira a moldura. O nome pode vir do título do cartão, com `aria-labelledby`. */
export const InsideCard: Story = {
  render: function Render() {
    const [page, setPage] = useState(1);
    return (
      <Card>
        <CardHeader>
          <CardTitle id="hours-title">Horas por pessoa</CardTitle>
        </CardHeader>
        <Table variant="plain" aria-labelledby="hours-title">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Pessoa</TableHeaderCell>
              <TableHeaderCell>Equipe</TableHeaderCell>
              <TableHeaderCell align="end">Horas</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.slice((page - 1) * 4, page * 4).map((person) => (
              <TableRow key={person.name}>
                <TableHeaderCell scope="row">{person.name}</TableHeaderCell>
                <TableCell>{person.team}</TableCell>
                <TableCell align="end">{person.hours}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination
          label="Páginas de horas por pessoa"
          page={page}
          pageCount={12}
          onPageChange={setPage}
          previousLabel="Anterior"
          nextLabel="Próxima"
          getPageLabel={(number) => `Página ${number}`}
        />
      </Card>
    );
  },
};

/** Sem itens, ou enquanto carrega, o cabeçalho continua no lugar. */
export const EmptyAndLoading: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-6)' }}>
      <Table caption="Pedidos arquivados">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Pedido</TableHeaderCell>
            <TableHeaderCell>Cliente</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={2}>
              <EmptyState icon={<Inbox />} title="Nenhum pedido arquivado" />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Table caption="Pedidos" aria-busy="true">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Pedido</TableHeaderCell>
            <TableHeaderCell>Cliente</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[1, 2, 3].map((row) => (
            <TableRow key={row}>
              <TableCell>
                <Skeleton style={{ inlineSize: '60%' }} />
              </TableCell>
              <TableCell>
                <Skeleton style={{ inlineSize: '80%' }} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};

/** Quando não usar: para itens sem colunas a comparar, use `List`; para organizar a página, CSS. */
export const WhenNotToUse: Story = {
  render: () => (
    <Table caption="Contato" size="sm">
      <TableBody>
        <TableRow>
          <TableHeaderCell scope="row">Telefone</TableHeaderCell>
          <TableCell>
            Um par de nome e valor é uma lista de descrição (`dl`), não uma tabela.
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
