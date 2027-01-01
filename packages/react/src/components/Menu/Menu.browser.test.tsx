import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { animationsSettled } from '../../../test/motion.js';
import { Dialog, DialogClose } from '../Dialog/index.js';
import { Tooltip } from '../Tooltip/index.js';
import {
  Menu,
  MenuItem,
  MenuList,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from './Menu.js';
import type { MenuListProps } from './Menu.js';

function Example({
  onAction,
  ...props
}: MenuListProps & { onAction?: (event: React.MouseEvent) => void }) {
  return (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuList {...props}>
        <MenuItem onClick={onAction}>Rename</MenuItem>
        <MenuItem onClick={onAction}>Duplicate</MenuItem>
        <MenuItem disabled onClick={onAction}>
          Move
        </MenuItem>
        <MenuSeparator />
        <MenuItem onClick={onAction}>Remove</MenuItem>
        <MenuItem onClick={onAction}>Índice</MenuItem>
      </MenuList>
    </Menu>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Actions' });
const list = () => screen.getByRole('menu', { hidden: true });
const item = (name: string) => screen.getByRole('menuitem', { name });
const isOpen = () => list().matches(':popover-open');
const opened = () => waitFor(() => expect(trigger()).toHaveAttribute('aria-expanded', 'true'));
const closed = () => waitFor(() => expect(trigger()).toHaveAttribute('aria-expanded', 'false'));

async function openWith(key: string) {
  trigger().focus();
  await userEvent.keyboard(`{${key}}`);
  await opened();
}

afterEach(() => vi.restoreAllMocks());

describe('Menu in the browser', () => {
  it.each([
    ['Enter', 'Rename'],
    ['ArrowDown', 'Rename'],
    ['ArrowUp', 'Índice'],
  ])('%s opens with the focus on %s', async (key, name) => {
    render(<Example />);
    await openWith(key);
    expect(item(name)).toHaveFocus();
  });

  it('arrows wrap around and go through disabled items; Home and End go to the ends', async () => {
    render(<Example />);
    await openWith('Enter');
    await userEvent.keyboard('{ArrowUp}');
    expect(item('Índice')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(item('Rename')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(item('Move')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(item('Índice')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(item('Rename')).toHaveFocus();
  });

  it('typing goes to the item: word, repeated letter and no accent', async () => {
    render(<Example />);
    await openWith('Enter');
    await userEvent.keyboard('rem');
    expect(item('Remove')).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 550));
    await userEvent.keyboard('i');
    expect(item('Índice')).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 550));
    await userEvent.keyboard('rr');
    expect(item('Remove')).toHaveFocus();
  });

  it('Esc closes, returns the focus and allows reopening', async () => {
    render(<Example />);
    await openWith('Enter');
    await userEvent.keyboard('{Escape}');
    await closed();
    expect(trigger()).toHaveFocus();
    await openWith('Enter');
    expect(isOpen()).toBe(true);
  });

  it('Tab closes and goes on to the next element', async () => {
    render(
      <>
        <Example />
        <input aria-label="After" />
      </>,
    );
    await openWith('Enter');
    await userEvent.keyboard('{Tab}');
    await closed();
    expect(screen.getByLabelText('After')).toHaveFocus();
  });

  it.each(['Enter', ' '])(
    'the "%s" key chooses the item, closes and returns the focus',
    async (key) => {
      const onAction = vi.fn();
      render(<Example onAction={onAction} />);
      await openWith('Enter');
      await userEvent.keyboard(key === 'Enter' ? '{Enter}' : ' ');
      await closed();
      expect(onAction).toHaveBeenCalledOnce();
      expect(trigger()).toHaveFocus();
    },
  );

  it('a disabled item does not act or close', async () => {
    const onAction = vi.fn();
    render(<Example onAction={onAction} />);
    await openWith('Enter');
    await userEvent.keyboard('m{Enter}');
    expect(item('Move')).toHaveFocus();
    expect(onAction).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
  });

  it('preventDefault in onClick keeps the menu open', async () => {
    render(<Example onAction={(event) => event.preventDefault()} />);
    await openWith('Enter');
    await userEvent.keyboard('{Enter}');
    expect(isOpen()).toBe(true);
  });

  it('with the pointer: opens with no highlight, the item under it gets the focus and a click on the button closes', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await opened();
    expect(list()).toHaveFocus();
    await userEvent.hover(item('Duplicate'));
    expect(item('Duplicate')).toHaveFocus();
    await userEvent.click(trigger());
    await closed();
    expect(isOpen()).toBe(false);
  });

  it('clicking outside closes', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await opened();
    await userEvent.click(page.elementLocator(document.documentElement), {
      position: { x: 700, y: 450 },
    });
    await closed();
  });

  it('the current option has a mark at the end; choosing another one moves it', async () => {
    function Options() {
      const [value, setValue] = useState<string | null>('light');
      return (
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuList>
            <MenuRadioGroup label="Theme" value={value} onValueChange={setValue}>
              <MenuRadioItem value="light">Light</MenuRadioItem>
              <MenuRadioItem value="dark">Dark</MenuRadioItem>
            </MenuRadioGroup>
          </MenuList>
        </Menu>
      );
    }
    render(<Options />);
    const option = (name: string) => screen.getByRole('menuitemradio', { name });
    const isMarked = (name: string) => getComputedStyle(option(name), '::after').content !== 'none';
    await openWith('Enter');
    expect(screen.getByRole('group', { name: 'Theme' })).toContainElement(option('Dark'));
    expect(option('Light')).toHaveFocus();
    expect([isMarked('Light'), isMarked('Dark')]).toEqual([true, false]);

    await userEvent.click(option('Dark'));
    await closed();
    expect(trigger()).toHaveFocus();
    await openWith('ArrowDown');
    expect(option('Dark')).toHaveFocus();
    expect([isMarked('Light'), isMarked('Dark')]).toEqual([false, true]);
  });

  it('inside a dialog, Esc closes only the menu', async () => {
    render(
      <Dialog open aria-label="Project">
        <Example />
      </Dialog>,
    );
    await openWith('Enter');
    await userEvent.keyboard('{Escape}');
    await closed();
    expect(document.querySelector('dialog')).toHaveAttribute('open');
  });

  it('an item can open a dialog, which returns the focus to the button on close', async () => {
    function Page() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Example onAction={() => setOpen(true)} />
          <Dialog open={open} onClose={() => setOpen(false)} aria-label="Confirmation">
            <DialogClose>Cancel</DialogClose>
          </Dialog>
        </>
      );
    }
    render(<Page />);
    await openWith('Enter');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it('with a Tooltip on the same button, opening the menu closes the tooltip', async () => {
    render(
      <div style={{ paddingTop: 80 }}>
        <Menu>
          <Tooltip content="Actions" type="label">
            <MenuTrigger>…</MenuTrigger>
          </Tooltip>
          <MenuList aria-label="Actions">
            <MenuItem>Copy</MenuItem>
          </MenuList>
        </Menu>
      </div>,
    );
    const tooltip = screen.getByText('Actions');
    await pressTab();
    expect(tooltip.matches(':popover-open')).toBe(true);
    await userEvent.keyboard('{Enter}');
    await opened();
    expect(tooltip.matches(':popover-open')).toBe(false);
    expect(item('Copy')).toHaveFocus();
    expect(list().getBoundingClientRect().top).toBeCloseTo(
      trigger().getBoundingClientRect().bottom + 4,
      0,
    );
  });

  describe.each([
    ['CSS', true],
    ['JavaScript', false],
  ])('position with %s', (_, native) => {
    async function boxes(style: React.CSSProperties, props: MenuListProps = {}, dir = 'ltr') {
      if (!native) vi.spyOn(CSS, 'supports').mockReturnValue(false);
      render(
        <div dir={dir} style={{ position: 'absolute', ...style }}>
          <Example {...props} />
        </div>,
      );
      await openWith('Enter');
      await animationsSettled();
      return { anchor: trigger().getBoundingClientRect(), box: list().getBoundingClientRect() };
    }

    it.each([
      ['start', 'ltr', 'left'],
      ['end', 'ltr', 'right'],
      ['start', 'rtl', 'right'],
      ['end', 'rtl', 'left'],
    ] as const)('align="%s" in %s aligns to the %s edge', async (align, dir, edge) => {
      const { anchor, box } = await boxes({ left: 350, top: 100 }, { align }, dir);
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0);
      expect(box[edge]).toBeCloseTo(anchor[edge], 0);
    });

    it('with no space below, opens above', async () => {
      const { anchor, box } = await boxes({ left: 300, top: 440 });
      expect(box.bottom).toBeCloseTo(anchor.top - 4, 0);
    });

    it('follows the button on scroll', async () => {
      await boxes({ left: 300, top: 100, height: 2000 });
      window.scrollTo(0, 60);
      await waitFor(() =>
        expect(list().getBoundingClientRect().top).toBeCloseTo(
          trigger().getBoundingClientRect().bottom + 4,
          0,
        ),
      );
      expect(window.scrollY).toBe(60);
      window.scrollTo(0, 0);
    });
  });
});
