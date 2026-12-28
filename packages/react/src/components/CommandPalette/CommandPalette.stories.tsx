import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarDays, FolderKanban, House, Plus, Search, Settings, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../Button/index.js';
import { Kbd } from '../Kbd/index.js';
import { toast, Toaster } from '../Toast/index.js';
import { CommandPalette } from './CommandPalette.js';

const meta = {
  title: 'Components/CommandPalette',
  component: CommandPalette,
  tags: ['autodocs'],
  parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
  args: {
    open: false,
    onOpenChange: () => {},
    label: 'Buscar páginas e ações',
    placeholder: 'O que você procura?',
    emptyMessage: 'Nada encontrado. Tente outra palavra.',
    resultsMessage: (count) => (count === 1 ? '1 resultado' : `${count} resultados`),
    footer: (
      <>
        <span>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> navegar
        </span>
        <span>
          <Kbd>↵</Kbd> abrir
        </span>
        <span>
          <Kbd>esc</Kbd> fechar
        </span>
      </>
    ),
    groups: [
      {
        id: 'pages',
        label: 'Páginas',
        items: [
          { id: 'home', label: 'Início', icon: <House size={18} /> },
          { id: 'calendar', label: 'Calendário', icon: <CalendarDays size={18} /> },
          {
            id: 'settings',
            label: 'Configurações',
            icon: <Settings size={18} />,
            keywords: ['preferências', 'conta'],
          },
        ],
      },
      {
        id: 'projects',
        label: 'Projetos',
        items: [
          { id: 'site', label: 'Site novo', description: 'Marketing' },
          { id: 'office', label: 'Mudança de escritório', description: 'Operações' },
        ].map((item) => ({ ...item, icon: <FolderKanban size={18} /> })),
      },
      {
        id: 'actions',
        label: 'Ações',
        items: [
          { id: 'new', label: 'Nova tarefa', icon: <Plus size={18} />, shortcut: 'N' },
          { id: 'invite', label: 'Convidar pessoa', icon: <UserPlus size={18} /> },
        ],
      },
    ].map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item, onSelect: () => toast(item.label) })),
    })),
  },
  argTypes: { groups: { control: false }, footer: { control: false } },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          <Search size={16} aria-hidden="true" />
          Buscar <Kbd>⌘K</Kbd>
        </Button>
        <CommandPalette {...args} open={open} onOpenChange={setOpen} />
        <Toaster label="Avisos" closeLabel="Fechar" />
      </>
    );
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Abre com o botão ou com ⌘K (Ctrl+K). Busca sem diferenciar acentos nem maiúsculas. */
export const Default: Story = {};

export const Open: Story = { args: { open: true } };

/**
 * Quando não usar: como único caminho para uma página ou ação. Ela é um atalho; o menu continua
 * tendo tudo. Para escolher um valor em um formulário, use `Select`.
 */
export const WhenNotToUse: Story = {};
