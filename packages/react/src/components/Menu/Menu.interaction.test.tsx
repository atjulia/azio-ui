import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { installPopoverStub } from '../../../test/popover.js';
import { Menu, MenuItem, MenuList, MenuRadioGroup, MenuRadioItem, MenuTrigger } from './Menu.js';
import type { MenuItemProps, MenuListProps, MenuRadioItemProps, MenuTriggerProps } from './Menu.js';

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

describe('Menu with options, interaction', () => {
  const onValueChange = vi.fn();

  function Options({
    actions,
    option,
  }: {
    actions?: boolean;
    option?: Partial<MenuRadioItemProps>;
  }) {
    const [value, setValue] = useState<string | null>('b');
    return (
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuList>
          {actions && <MenuItem>First</MenuItem>}
          <MenuRadioGroup
            value={value}
            onValueChange={(next) => {
              onValueChange(next);
              setValue(next);
            }}
          >
            <MenuRadioItem value="a" {...option}>
              Alpha
            </MenuRadioItem>
            <MenuRadioItem value="b">Beta</MenuRadioItem>
            <MenuRadioItem value="c" disabled>
              Gamma
            </MenuRadioItem>
          </MenuRadioGroup>
          {actions && <MenuItem>Last</MenuItem>}
        </MenuList>
      </Menu>
    );
  }
  const setupOptions = (props: Parameters<typeof Options>[0] = {}) => {
    onValueChange.mockClear();
    render(<Options {...props} />);
    return userEvent.setup();
  };

  it.each(['{Enter}', '{ArrowDown}', '{ArrowUp}'])(
    '%s opens with the focus on the current option',
    async (key) => {
      await openWith(setupOptions(), key);
      expect(item('Beta')).toHaveFocus();
    },
  );

  it.each([
    ['{ArrowDown}', 'First'],
    ['{ArrowUp}', 'Last'],
  ])('with actions around them, %s opens on %s', async (key, name) => {
    await openWith(setupOptions({ actions: true }), key);
    expect(item(name)).toHaveFocus();
  });

  it('arrows and typing go through the options along with the actions', async () => {
    const user = setupOptions({ actions: true });
    await openWith(user);
    const path = [];
    for (let step = 0; step < 5; step++) {
      await user.keyboard('{ArrowDown}');
      path.push(document.activeElement!.textContent);
    }
    expect(path).toEqual(['Alpha', 'Beta', 'Gamma', 'Last', 'First']);
    await user.keyboard('be');
    expect(item('Beta')).toHaveFocus();
  });

  it('choosing marks the option, closes and returns the focus', async () => {
    const user = setupOptions();
    await openWith(user);
    await user.keyboard('{ArrowUp}{Enter}');
    await closed();
    expect(onValueChange.mock.calls).toEqual([['a']]);
    expect(item('Alpha')).toHaveAttribute('aria-checked', 'true');
    expect(item('Beta')).toHaveAttribute('aria-checked', 'false');
    expect(button()).toHaveFocus();
  });

  it('choosing the current one only closes', async () => {
    const user = setupOptions();
    await openWith(user);
    await user.keyboard('{Enter}');
    await closed();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('a disabled option cannot be chosen', async () => {
    const user = setupOptions();
    await openWith(user);
    await user.click(item('Gamma'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(isOpen(menu())).toBe(true);
  });

  it('preventDefault in onClick chooses and keeps the menu open', async () => {
    const user = setupOptions({ option: { onClick: (event) => event.preventDefault() } });
    await openWith(user);
    await user.click(item('Alpha'));
    expect(onValueChange.mock.calls).toEqual([['a']]);
    expect(isOpen(menu())).toBe(true);
    expect(item('Alpha')).toHaveAttribute('aria-checked', 'true');
  });
});
