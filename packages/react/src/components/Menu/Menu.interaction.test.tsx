import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { installPopoverStub } from '../../../test/popover.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from './Menu.js';
import type { MenuItemProps, MenuListProps, MenuTriggerProps } from './Menu.js';

/** The logic of Menu, with a simulated `popover`. The real behavior is in `Menu.browser.test.tsx`. */
const { isOpen } = installPopoverStub();

interface ExampleProps {
  trigger?: MenuTriggerProps;
  list?: MenuListProps;
  item?: MenuItemProps;
}

const setup = ({ trigger, list, item }: ExampleProps = {}) => {
  render(
    <Menu>
      <MenuTrigger {...trigger}>Actions</MenuTrigger>
      <MenuList {...list}>
        <MenuItem {...item}>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuItem disabled>Move</MenuItem>
        <MenuItem>Remove</MenuItem>
        <MenuItem>Índice</MenuItem>
      </MenuList>
    </Menu>,
  );
  return userEvent.setup();
};

const button = () => screen.getByText('Actions');
const menu = () => screen.getByRole('menu', { hidden: true });
const item = (name: string) => screen.getByText(name);
const opened = () => waitFor(() => expect(button()).toHaveAttribute('aria-expanded', 'true'));
const closed = () => waitFor(() => expect(button()).toHaveAttribute('aria-expanded', 'false'));

const openWith = async (user: ReturnType<typeof userEvent.setup>, key = '{ArrowDown}') => {
  button().focus();
  await user.keyboard(key);
  await opened();
};

describe('Menu, interaction', () => {
  it.each([
    ['{Enter}', 'Rename'],
    ['{ArrowDown}', 'Rename'],
    ['{ArrowUp}', 'Índice'],
  ])('%s opens with the focus on %s', async (key, name) => {
    await openWith(setup(), key);
    expect(item(name)).toHaveFocus();
  });

  it('with the pointer, opens with the focus on the list and no item highlighted', async () => {
    const user = setup();
    await user.click(button());
    await opened();
    expect(menu()).toHaveFocus();
  });

  it('arrows wrap around and go through the disabled item; Home and End go to the ends', async () => {
    const user = setup();
    await openWith(user);
    for (const [key, name] of [
      ['{ArrowUp}', 'Índice'],
      ['{ArrowDown}', 'Rename'],
      ['{ArrowDown}{ArrowDown}', 'Move'],
      ['{End}', 'Índice'],
      ['{Home}', 'Rename'],
    ] as const) {
      await user.keyboard(key);
      expect(item(name)).toHaveFocus();
    }
  });

  it('typing goes to the item; a repeated letter goes through the ones that start with it', async () => {
    const user = setup();
    await openWith(user);
    await user.keyboard('r');
    expect(item('Remove')).toHaveFocus();
    await user.keyboard('r');
    expect(item('Rename')).toHaveFocus();
  });

  it('letters in a row form a word; after a pause, another one starts', async () => {
    const user = setup();
    await openWith(user);
    await user.keyboard('rem');
    expect(item('Remove')).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 550));
    await user.keyboard('d');
    expect(item('Duplicate')).toHaveFocus();
  });

  it('typing ignores accents and shortcuts with a modifier', async () => {
    const user = setup();
    await openWith(user);
    await user.keyboard('{Control>}i{/Control}');
    expect(item('Rename')).toHaveFocus();
    await user.keyboard('i');
    expect(item('Índice')).toHaveFocus();
  });

  it('activating an item calls onClick, closes and returns the focus', async () => {
    const onClick = vi.fn();
    const user = setup({ item: { onClick } });
    await openWith(user);
    await user.keyboard('{Enter}');
    await closed();
    expect(onClick).toHaveBeenCalledOnce();
    expect(button()).toHaveFocus();
  });

  it('a disabled item does not act or close', async () => {
    const onClick = vi.fn();
    const user = setup({ item: { disabled: true, onClick } });
    await openWith(user);
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(isOpen(menu())).toBe(true);
  });

  it('preventDefault in the onClick of the item keeps the menu open', async () => {
    const user = setup({ item: { onClick: (event) => event.preventDefault() } });
    await openWith(user);
    await user.keyboard('{Enter}');
    expect(isOpen(menu())).toBe(true);
  });

  it('Tab closes', async () => {
    const user = setup();
    await openWith(user);
    await user.tab();
    await closed();
    expect(isOpen(menu())).toBe(false);
  });

  it('the pointer highlights the item and, on leaving, returns the focus to the list; touch does not highlight', async () => {
    const onPointerMove = vi.fn();
    const onPointerLeave = vi.fn();
    const user = setup({ item: { onPointerMove }, list: { onPointerLeave } });
    await user.click(button());
    await opened();

    fireEvent.pointerMove(item('Rename'), { pointerType: 'touch' });
    expect(menu()).toHaveFocus();
    fireEvent.pointerMove(item('Rename'), { pointerType: 'mouse' });
    expect(item('Rename')).toHaveFocus();
    fireEvent.pointerLeave(menu());
    expect(menu()).toHaveFocus();
    expect(onPointerMove).toHaveBeenCalledTimes(2);
    expect(onPointerLeave).toHaveBeenCalledOnce();
  });

  it('preventDefault in the onKeyDown of the button or the list turns off the Menu keys', async () => {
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

  it('passes on refs and events of the button and the list', async () => {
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
