import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { Button } from '../Button/index.js';
import { Dialog } from '../Dialog/index.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from '../Menu/index.js';
import { animationsSettled } from '../../../test/motion.js';
import { Tooltip } from './Tooltip.js';
import type { TooltipProps } from './Tooltip.js';

function Example({ name = 'Button', ...props }: Partial<TooltipProps> & { name?: string }) {
  return (
    <Tooltip content={`Tip for ${name}`} {...props}>
      <Button>{name}</Button>
    </Tooltip>
  );
}

const button = (name = 'Button') => screen.getByRole('button', { name });
const tip = (name = 'Button') => screen.getByText(`Tip for ${name}`);
const isOpen = (name?: string) => tip(name).matches(':popover-open');
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const outside = () => page.elementLocator(document.documentElement);
const hoverOut = () => userEvent.hover(outside(), { position: { x: 790, y: 490 } });

async function focusByKeyboard() {
  await pressTab();
  expect(button()).toHaveFocus();
}

beforeEach(async () => {
  await hoverOut();
  // Goes past the time when the next tooltip would open without waiting.
  await wait(350);
});
afterEach(() => vi.restoreAllMocks());

describe('Tooltip in the browser', () => {
  it('on hover, waits before opening and closes on leaving', async () => {
    render(<Example />);
    await userEvent.hover(button());
    expect(isOpen()).toBe(false);
    await waitFor(() => expect(isOpen()).toBe(true));
    await hoverOut();
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it('stays open with the pointer over it', async () => {
    render(<Example />);
    await userEvent.hover(button());
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.hover(tip());
    await wait(300);
    expect(isOpen()).toBe(true);
  });

  it('opens on keyboard focus; Esc closes without moving the focus', async () => {
    render(<Example />);
    await focusByKeyboard();
    expect(isOpen()).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
    expect(button()).toHaveFocus();
  });

  it('in a dialog, the first Esc closes only the tooltip', async () => {
    render(
      <Dialog open aria-label="Notice">
        <Button>First</Button>
        <Example />
      </Dialog>,
    );
    await focusByKeyboard();
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.keyboard('{Escape}');
    await wait(50);
    expect(isOpen()).toBe(false);
    expect(document.querySelector('dialog')).toHaveAttribute('open');
  });

  it('clicking closes and does not reopen', async () => {
    render(<Example />);
    await userEvent.hover(button());
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.click(button());
    await wait(100);
    expect(isOpen()).toBe(false);
  });

  it('the neighbor opens without waiting, and only one stays open', async () => {
    render(
      <div style={{ paddingTop: 80 }}>
        <Example name="A" />
        <Example name="B" />
      </div>,
    );
    await userEvent.hover(button('A'));
    await waitFor(() => expect(isOpen('A')).toBe(true));
    await userEvent.hover(button('B'));
    await wait(50);
    expect([isOpen('A'), isOpen('B')]).toEqual([false, true]);
  });

  it('unmounting while open does not leave Esc captured', async () => {
    const { unmount } = render(<Example />);
    await focusByKeyboard();
    unmount();
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  /** The same cases with the CSS and with the JavaScript fallback. */
  describe.each([
    ['CSS', true],
    ['JavaScript', false],
  ])('position with %s', (_, native) => {
    beforeEach(() => {
      if (!native) vi.spyOn(CSS, 'supports').mockReturnValue(false);
    });

    async function boxes(props: Partial<TooltipProps>, style: React.CSSProperties, dir = 'ltr') {
      render(
        <div dir={dir} style={{ position: 'absolute', ...style }}>
          <Example {...props} />
        </div>,
      );
      await focusByKeyboard();
      await waitFor(() => expect(isOpen()).toBe(true));
      await animationsSettled();
      return {
        anchor: button().getBoundingClientRect(),
        box: tip().getBoundingClientRect(),
      };
    }
    const center = (rect: DOMRect) => rect.left + rect.width / 2;

    it('above, centered', async () => {
      const { anchor, box } = await boxes({}, { left: 300, top: 200 });
      expect(box.bottom).toBeCloseTo(anchor.top - 8, 0);
      expect(center(box)).toBeCloseTo(center(anchor), 0);
    });

    it('with no space above, goes below', async () => {
      const { anchor, box } = await boxes({}, { left: 300, top: 0 });
      expect(box.top).toBeCloseTo(anchor.bottom + 8, 0);
    });

    it('near the edge, does not leave the screen', async () => {
      const { box } = await boxes({ content: 'Tip for Button' }, { left: 0, top: 200 });
      expect(box.left).toBeGreaterThanOrEqual(0);
    });

    it.each(['ltr', 'rtl'])('side="end" follows the text direction in %s', async (dir) => {
      const { anchor, box } = await boxes({ side: 'end' }, { left: 300, top: 200 }, dir);
      if (dir === 'ltr') expect(box.left).toBeCloseTo(anchor.right + 8, 0);
      else expect(box.right).toBeCloseTo(anchor.left - 8, 0);
    });
  });

  describe('on the button of a menu', () => {
    const setup = () => {
      render(
        <div style={{ padding: 80 }}>
          <Menu>
            <Tooltip content="More actions" type="label">
              <MenuTrigger>…</MenuTrigger>
            </Tooltip>
            <MenuList aria-label="More actions">
              <MenuItem>Copy</MenuItem>
            </MenuList>
          </Menu>
        </div>,
      );
      return {
        trigger: screen.getByRole('button'),
        tip: screen.getByText('More actions'),
        item: screen.getByText('Copy'),
      };
    };

    // On close, the browser returns the focus to the button before finishing, and refuses to open another popover.
    it.each(['{Enter}', '{Escape}'])(
      '%s closes the menu without an error and without opening the tooltip',
      async (key) => {
        const errors = vi.fn((event: ErrorEvent) => event.preventDefault());
        window.addEventListener('error', errors);
        const { trigger, tip, item } = setup();
        await pressTab();
        await userEvent.keyboard('{Enter}');
        await waitFor(() => expect(item).toHaveFocus());

        await userEvent.keyboard(key);
        await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
        window.removeEventListener('error', errors);
        expect(errors).not.toHaveBeenCalled();
        expect(trigger).toHaveFocus();
        expect(tip.matches(':popover-open')).toBe(false);
      },
    );

    it('an item chosen before the menu finishes opening does not cause an error', async () => {
      const errors = vi.fn((event: ErrorEvent) => event.preventDefault());
      window.addEventListener('error', errors);
      const { trigger, item } = setup();
      await pressTab();
      // All at once: the browser has not yet said that the menu is open.
      act(() => {
        trigger.click();
        item.focus();
        item.click();
      });
      window.removeEventListener('error', errors);
      expect(errors).not.toHaveBeenCalled();
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('with the menu open, the pointer on the button does not open the tooltip on top', async () => {
      const { trigger, tip } = setup();
      await userEvent.click(trigger);
      await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
      fireEvent.pointerEnter(trigger, { pointerType: 'mouse' });
      await wait(250);
      expect(tip.matches(':popover-open')).toBe(false);
    });
  });
});
