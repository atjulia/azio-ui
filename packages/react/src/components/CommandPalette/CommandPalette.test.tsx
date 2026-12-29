import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installDialogStub } from '../../../test/dialog.js';
import { CommandPalette } from './CommandPalette.js';
import type { CommandItem, CommandPaletteProps } from './CommandPalette.js';

beforeEach(installDialogStub);

const goHome = vi.fn();
const goSettings = vi.fn();
const create = vi.fn();
beforeEach(() => vi.clearAllMocks());

const groups = [
  {
    id: 'pages',
    label: 'Pages',
    items: [
      { id: 'home', label: 'Home', onSelect: goHome },
      { id: 'settings', label: 'Configurações', description: 'Account', onSelect: goSettings },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    items: [
      { id: 'new', label: 'New task', keywords: ['create'], shortcut: 'N', onSelect: create },
    ],
  },
];

function Example({
  initial = true,
  ...props
}: Partial<CommandPaletteProps> & { initial?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      groups={groups}
      label="Search"
      emptyMessage="Nothing found."
      resultsMessage={(count) => `${count} results`}
      {...props}
    />
  );
}

const field = () => screen.getByRole('combobox', { name: 'Search' });
const active = () => document.getElementById(field().getAttribute('aria-activedescendant') ?? '');
const options = () => screen.queryAllByRole('option').map((option) => option.textContent);
const isOpen = () => document.querySelector('dialog')!.open;

describe('CommandPalette', () => {
  it('lists the groups, with the first option active', () => {
    render(<Example />);
    expect(screen.getByRole('group', { name: 'Pages' })).toBeInTheDocument();
    expect(options()).toHaveLength(3);
    expect(active()).toHaveTextContent('Home');
    expect(active()).toHaveAttribute('aria-selected', 'true');
  });

  it('the arrows go through the groups and around the ends; Enter chooses and closes', async () => {
    render(<Example />);
    await userEvent.click(field());
    await userEvent.keyboard('{ArrowUp}');
    expect(active()).toHaveTextContent('New task');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(active()).toHaveTextContent('Configurações');
    await userEvent.keyboard('{Enter}');
    expect(goSettings).toHaveBeenCalledOnce();
    expect(isOpen()).toBe(false);
  });

  it.each([
    ['configuracoes', 'Configurações'],
    ['account conf', 'Configurações'],
    ['create', 'New task'],
  ])('"%s" finds %s and announces the count', async (query, label) => {
    render(<Example />);
    await userEvent.type(field(), query);
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(active()).toHaveTextContent(label);
    expect(screen.getByRole('status')).toHaveTextContent('1 results');
  });

  it('says when nothing matches, and Enter does nothing', async () => {
    render(<Example />);
    await userEvent.type(field(), 'zzz{Enter}');
    expect(options()).toEqual([]);
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).not.toHaveAttribute('aria-activedescendant');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing found.');
    expect(isOpen()).toBe(true);
  });

  it('a click chooses', async () => {
    render(<Example />);
    await userEvent.click(screen.getByText('New task'));
    expect(create).toHaveBeenCalledOnce();
    expect(isOpen()).toBe(false);
  });

  it('Enter during composition does not choose', () => {
    render(<Example />);
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
    expect(goHome).not.toHaveBeenCalled();
  });

  it('⌘K and Ctrl+K open and close, and the search starts clean', async () => {
    render(<Example initial={false} />);
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(isOpen()).toBe(true);
    await userEvent.type(field(), 'home');
    await userEvent.keyboard('{Meta>}k{/Meta}');
    expect(isOpen()).toBe(false);
    await userEvent.keyboard('{Meta>}k{/Meta}');
    expect(field()).toHaveValue('');
    expect(options()).toHaveLength(3);
  });

  it('does not go through the items while closed, and keeps the results during the exit', () => {
    const label = vi.fn(() => 'Home');
    const item = { id: 'home', onSelect: goHome } as unknown as CommandItem;
    Object.defineProperty(item, 'label', { get: label });
    const palette = (open: boolean) => (
      <Example open={open} groups={[{ id: 'pages', label: 'Pages', items: [item] }]} />
    );
    const { rerender } = render(palette(false));
    rerender(palette(false));
    expect(label).not.toHaveBeenCalled();
    rerender(palette(true));
    expect(options()).toEqual(['Home ']);
    label.mockClear();
    rerender(palette(false));
    expect(label).not.toHaveBeenCalled();
    expect(screen.getByText('Home')).toBeInTheDocument();
  });

  it('hotkey={false} leaves the keys alone', async () => {
    render(<Example initial={false} hotkey={false} />);
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(isOpen()).toBe(false);
  });

  it('with onQueryChange, shows the groups as they come', async () => {
    const onQueryChange = vi.fn();
    render(<Example onQueryChange={onQueryChange} />);
    await userEvent.type(field(), 'zz');
    expect(onQueryChange).toHaveBeenLastCalledWith('zz');
    expect(options()).toHaveLength(3);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Example footer="Enter opens" className="mine" />);
    expect(container.querySelector('dialog')).toHaveClass('azio-command-palette', 'mine');
    expect(await axeViolations(container)).toEqual([]);
  });
});
