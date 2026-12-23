import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { installPopoverStub } from '../../../test/popover.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from './Menu.js';
import type { MenuItemProps, MenuListProps, MenuTriggerProps } from './Menu.js';

/** A lógica do Menu, com `popover` simulado. O comportamento real está em `Menu.browser.test.tsx`. */
const { isOpen } = installPopoverStub();

interface ExampleProps {
  trigger?: MenuTriggerProps;
  list?: MenuListProps;
  item?: MenuItemProps;
}

const setup = ({ trigger, list, item }: ExampleProps = {}) => {
  render(
    <Menu>
      <MenuTrigger {...trigger}>Ações</MenuTrigger>
      <MenuList {...list}>
        <MenuItem {...item}>Renomear</MenuItem>
        <MenuItem>Duplicar</MenuItem>
        <MenuItem disabled>Mover</MenuItem>
        <MenuItem>Remover</MenuItem>
        <MenuItem>Índice</MenuItem>
      </MenuList>
    </Menu>,
  );
  return userEvent.setup();
};

const button = () => screen.getByText('Ações');
const menu = () => screen.getByRole('menu', { hidden: true });
const item = (name: string) => screen.getByText(name);
const opened = () => waitFor(() => expect(button()).toHaveAttribute('aria-expanded', 'true'));
const closed = () => waitFor(() => expect(button()).toHaveAttribute('aria-expanded', 'false'));

const openWith = async (user: ReturnType<typeof userEvent.setup>, key = '{ArrowDown}') => {
  button().focus();
  await user.keyboard(key);
  await opened();
};

describe('Menu, interação', () => {
  it.each([
    ['{Enter}', 'Renomear'],
    ['{ArrowDown}', 'Renomear'],
    ['{ArrowUp}', 'Índice'],
  ])('%s abre com o foco em %s', async (key, name) => {
    await openWith(setup(), key);
    expect(item(name)).toHaveFocus();
  });

  it('pelo ponteiro, abre com o foco na lista, sem item em destaque', async () => {
    const user = setup();
    await user.click(button());
    await opened();
    expect(menu()).toHaveFocus();
  });

  it('setas dão a volta e passam pelo desabilitado; Home e End vão às pontas', async () => {
    const user = setup();
    await openWith(user);
    for (const [key, name] of [
      ['{ArrowUp}', 'Índice'],
      ['{ArrowDown}', 'Renomear'],
      ['{ArrowDown}{ArrowDown}', 'Mover'],
      ['{End}', 'Índice'],
      ['{Home}', 'Renomear'],
    ] as const) {
      await user.keyboard(key);
      expect(item(name)).toHaveFocus();
    }
  });

  it('digitar vai ao item; a letra repetida percorre os que começam com ela', async () => {
    const user = setup();
    await openWith(user);
    await user.keyboard('r');
    expect(item('Remover')).toHaveFocus();
    await user.keyboard('r');
    expect(item('Renomear')).toHaveFocus();
  });

  it('letras seguidas formam uma palavra; depois de uma pausa, começa outra', async () => {
    const user = setup();
    await openWith(user);
    await user.keyboard('rem');
    expect(item('Remover')).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 550));
    await user.keyboard('d');
    expect(item('Duplicar')).toHaveFocus();
  });

  it('digitar ignora acentos e atalhos com modificador', async () => {
    const user = setup();
    await openWith(user);
    await user.keyboard('{Control>}i{/Control}');
    expect(item('Renomear')).toHaveFocus();
    await user.keyboard('i');
    expect(item('Índice')).toHaveFocus();
  });

  it('acionar um item chama onClick, fecha e devolve o foco', async () => {
    const onClick = vi.fn();
    const user = setup({ item: { onClick } });
    await openWith(user);
    await user.keyboard('{Enter}');
    await closed();
    expect(onClick).toHaveBeenCalledOnce();
    expect(button()).toHaveFocus();
  });

  it('item desabilitado não age nem fecha', async () => {
    const onClick = vi.fn();
    const user = setup({ item: { disabled: true, onClick } });
    await openWith(user);
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(isOpen(menu())).toBe(true);
  });

  it('preventDefault no onClick do item mantém o menu aberto', async () => {
    const user = setup({ item: { onClick: (event) => event.preventDefault() } });
    await openWith(user);
    await user.keyboard('{Enter}');
    expect(isOpen(menu())).toBe(true);
  });

  it('Tab fecha', async () => {
    const user = setup();
    await openWith(user);
    await user.tab();
    await closed();
    expect(isOpen(menu())).toBe(false);
  });

  it('o ponteiro destaca o item e, ao sair, devolve o foco à lista; o toque não destaca', async () => {
    const onPointerMove = vi.fn();
    const onPointerLeave = vi.fn();
    const user = setup({ item: { onPointerMove }, list: { onPointerLeave } });
    await user.click(button());
    await opened();

    fireEvent.pointerMove(item('Renomear'), { pointerType: 'touch' });
    expect(menu()).toHaveFocus();
    fireEvent.pointerMove(item('Renomear'), { pointerType: 'mouse' });
    expect(item('Renomear')).toHaveFocus();
    fireEvent.pointerLeave(menu());
    expect(menu()).toHaveFocus();
    expect(onPointerMove).toHaveBeenCalledTimes(2);
    expect(onPointerLeave).toHaveBeenCalledOnce();
  });

  it('preventDefault no onKeyDown do botão ou da lista desliga as teclas do Menu', async () => {
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    const user = setup({ trigger: { onKeyDown }, list: { onKeyDown } });
    button().focus();
    await user.keyboard('{ArrowDown}');
    expect(isOpen(menu())).toBe(false);

    await user.click(button());
    await opened();
    await user.keyboard('{ArrowDown}');
    expect(menu()).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalledTimes(2);
  });

  it('repassa refs e eventos do botão e da lista', async () => {
    const triggerRef = createRef<HTMLButtonElement>();
    const listRef = createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const onToggle = vi.fn();
    const user = setup({ trigger: { ref: triggerRef, onClick }, list: { ref: listRef, onToggle } });
    await user.click(button());
    await opened();
    expect(triggerRef.current).toBe(button());
    expect(listRef.current).toBe(menu());
    expect(onClick).toHaveBeenCalledOnce();
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
