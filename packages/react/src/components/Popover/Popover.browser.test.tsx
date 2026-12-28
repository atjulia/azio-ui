import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from '../Menu/index.js';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover.js';

function setup(extra?: React.ReactNode) {
  render(
    <div style={{ padding: 80 }}>
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent>
          <input aria-label="Name" />
          {extra}
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>
      <Button>After</Button>
    </div>,
  );
}

const trigger = () => screen.getByRole('button', { name: 'Filters', hidden: true });
const panel = () => document.querySelector<HTMLElement>('.azio-popover')!;
const isOpen = () => panel().matches(':popover-open');

async function open() {
  trigger().focus();
  await userEvent.keyboard('{Enter}');
  await waitFor(() => expect(panel()).toHaveFocus());
}

describe('Popover in the browser', () => {
  it('opens below the button, with the focus on the panel, then on its first field', async () => {
    setup();
    await open();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(panel().getBoundingClientRect().top).toBeGreaterThanOrEqual(
      trigger().getBoundingClientRect().bottom,
    );
    await userEvent.keyboard('{Tab}');
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
  });

  it('Esc closes and gives the focus back', async () => {
    setup();
    await open();
    await userEvent.keyboard('{Tab}{Escape}');
    await waitFor(() => expect(isOpen()).toBe(false));
    await waitFor(() => expect(trigger()).toHaveFocus());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('PopoverClose closes and gives the focus back', async () => {
    setup();
    await open();
    screen.getByRole('button', { name: 'Done' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(trigger()).toHaveFocus();
  });

  it('closes when the focus leaves, without taking it back', async () => {
    setup();
    await open();
    screen.getByRole('textbox', { name: 'Name' }).focus();
    screen.getByRole('button', { name: 'After' }).focus();
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('a click on the button closes it', async () => {
    setup();
    await userEvent.click(trigger());
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.click(trigger());
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it('a menu inside opens and closes without closing the panel', async () => {
    setup(
      <Menu>
        <MenuTrigger>More</MenuTrigger>
        <MenuList>
          <MenuItem>Rename</MenuItem>
        </MenuList>
      </Menu>,
    );
    await open();
    screen.getByRole('button', { name: 'More' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'More' })).toHaveFocus());
    expect(isOpen()).toBe(true);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it.each(['top', 'bottom', 'start', 'end'] as const)('opens on the side %s', async (side) => {
    render(
      <div style={{ display: 'grid', placeItems: 'center', blockSize: 480 }}>
        <Popover>
          <PopoverTrigger>Filters</PopoverTrigger>
          <PopoverContent side={side} size="sm">
            Text
          </PopoverContent>
        </Popover>
      </div>,
    );
    await open();
    await animationsSettled();
    const [a, b] = [trigger().getBoundingClientRect(), panel().getBoundingClientRect()];
    const gap = {
      top: a.top - b.bottom,
      bottom: b.top - a.bottom,
      start: a.left - b.right,
      end: b.left - a.right,
    }[side];
    expect(gap).toBeCloseTo(8, 0);
    if (side === 'top' || side === 'bottom') expect(b.left).toBeCloseTo(a.left, 0);
    else expect(b.top).toBeCloseTo(a.top, 0);
    expect(b.width).toBe(240);
  });
});
