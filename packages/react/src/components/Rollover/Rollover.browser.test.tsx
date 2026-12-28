import { act, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { axeViolations } from '../../../test/axe.js';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { Dialog } from '../Dialog/index.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from '../Menu/index.js';
import {
  Rollover,
  RolloverBody,
  RolloverClose,
  RolloverConfirm,
  RolloverDiscard,
  RolloverFooter,
  RolloverHeader,
  RolloverKeepEditing,
  RolloverTitle,
} from './Rollover.js';
import type { RolloverProps } from './Rollover.js';

const onClose = vi.fn();

function Example({
  children,
  withConfirm = true,
  ...props
}: RolloverProps & { withConfirm?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Rollover
        {...props}
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
      >
        <RolloverHeader>
          <RolloverTitle>Edit</RolloverTitle>
          <RolloverClose label="Close" />
        </RolloverHeader>
        <form>
          <RolloverBody>
            <input aria-label="Name" />
            {children}
          </RolloverBody>
          <RolloverFooter>
            <Button>Save</Button>
          </RolloverFooter>
          {withConfirm && (
            <RolloverConfirm message="Leave without saving?">
              <RolloverDiscard>Discard</RolloverDiscard>
              <RolloverKeepEditing>Keep editing</RolloverKeepEditing>
            </RolloverConfirm>
          )}
        </form>
      </Rollover>
    </>
  );
}

const panel = () => document.querySelector<HTMLDialogElement>('.azio-rollover')!;
const box = (element: Element) => element.getBoundingClientRect();
const button = (name: string) => screen.getByRole('button', { name });
const field = () => screen.getByRole('textbox', { name: 'Name' });
const question = () => screen.queryByRole('group', { name: 'Leave without saving?' });

async function open() {
  button('Open').focus();
  await userEvent.keyboard('{Enter}');
  await waitFor(() => expect(panel().open).toBe(true));
  await animationsSettled();
}

const clickBackdrop = () =>
  userEvent.click(page.elementLocator(document.documentElement), {
    position: { x: 20, y: 200 },
    force: true,
  });

/** Time for a wrong closing to happen before stating that it did not. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

afterEach(async () => {
  onClose.mockClear();
  await page.viewport(800, 500);
});

describe('Rollover in the browser', () => {
  it('floats at the end of the screen, with the footer at the bottom', async () => {
    render(<Example />);
    await open();
    const { left, right, top, bottom } = box(panel());
    expect([innerWidth - right, top, innerHeight - bottom]).toEqual([8, 8, 8]);
    expect(left).toBeGreaterThan(8);
    expect(box(panel().querySelector('.azio-rollover-footer')!).bottom).toBeCloseTo(bottom - 1, 0);
  });

  it.each([
    ['start', 'ltr', 'left'],
    ['end', 'rtl', 'left'],
    ['start', 'rtl', 'right'],
  ] as const)('side %s in %s is on the %s', async (side, dir, edge) => {
    document.documentElement.dir = dir;
    render(<Example side={side} />);
    await open();
    const { left, right } = box(panel());
    expect(edge === 'left' ? left : innerWidth - right).toBeCloseTo(8, 0);
    expect(edge === 'left' ? innerWidth - right : left).toBeGreaterThan(8);
  });

  it('size changes the width at the sides, and the maximum height at the bottom', async () => {
    await page.viewport(1000, 600);
    const width = async (size: RolloverProps['size'] & string) => {
      const { unmount } = render(<Example size={size} />);
      await open();
      const result = box(panel()).width;
      unmount();
      return result;
    };
    expect([await width('sm'), await width('md'), await width('lg')]).toEqual([384, 480, 704]);

    render(
      <Example side="bottom" size="sm">
        <div style={{ blockSize: 900 }} />
      </Example>,
    );
    await open();
    expect(box(panel()).height).toBeCloseTo(240, 0);
  });

  it('at the bottom, is only as tall as its content', async () => {
    render(<Example side="bottom" size="lg" />);
    await open();
    expect(innerHeight - box(panel()).bottom).toBeCloseTo(8, 0);
    expect(box(panel()).height).toBeLessThan(260);
    expect(panel().scrollHeight).toBeLessThanOrEqual(panel().clientHeight);
  });

  it.each(['end', 'bottom'] as const)('side %s fits a phone', async (side) => {
    await page.viewport(320, 600);
    render(<Example side={side} />);
    await open();
    expect(box(panel()).width).toBe(320);
    expect(box(panel()).bottom).toBeCloseTo(600, 0);
    expect(panel().scrollWidth).toBe(panel().clientWidth);
  });

  describe('dragging the handle', () => {
    const drag = (distance: number) => {
      const handle = panel().querySelector('.azio-rollover__handle')!;
      // Without a real pointer, there is nothing to capture.
      handle.setPointerCapture = () => {};
      const at = (type: string, clientY: number) =>
        act(() => {
          handle.dispatchEvent(
            new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientY }),
          );
        });
      at('pointerdown', 100);
      at('pointermove', 100 + distance);
      const moved = panel().style.translate;
      at('pointerup', 100 + distance);
      return moved;
    };

    it('follows the pointer, and closes after some distance', async () => {
      render(<Example side="bottom" />);
      await open();
      expect(drag(120)).toBe('0px 120px');
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
      expect(panel().open).toBe(false);
      expect(panel().style.translate).toBe('');
    });

    it('goes back when it was only a little', async () => {
      render(<Example side="bottom" />);
      await open();
      drag(30);
      await settle();
      expect(panel().open).toBe(true);
      expect(panel().style.translate).toBe('');
    });

    it('asks first when there are unsaved changes', async () => {
      render(<Example side="bottom" confirmClose />);
      await open();
      drag(120);
      await waitFor(() => expect(question()).toBeInTheDocument());
      expect(panel().open).toBe(true);
    });

    it('does not exist where only the buttons close', async () => {
      render(<Example side="bottom" closedby="none" />);
      await open();
      expect(panel().querySelector('.azio-rollover__handle')).toBeNull();
    });
  });

  it.each(['end', 'bottom'] as const)(
    'side %s keeps the bars in place, and fields between them',
    async (side) => {
      render(
        <Example side={side}>
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i}>
              <input aria-label={`Field ${i}`} />
            </p>
          ))}
        </Example>,
      );
      await open();
      const header = panel().querySelector('.azio-rollover-header')!;
      const footer = panel().querySelector('.azio-rollover-footer')!;
      const between = (element: Element) => {
        expect(box(element).top).toBeGreaterThanOrEqual(box(header).bottom);
        expect(box(element).bottom).toBeLessThanOrEqual(box(footer).top);
      };
      field().focus();
      for (let i = 0; i < 20; i++) {
        await userEvent.keyboard('{Tab}');
        expect(screen.getByRole('textbox', { name: `Field ${i}` })).toHaveFocus();
        between(document.activeElement!);
      }
      for (let i = 18; i >= 0; i--) {
        await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
        between(document.activeElement!);
      }
      expect(box(header).top).toBeCloseTo(box(panel()).top + (side === 'bottom' ? 21 : 1), 0);
      expect(box(footer).bottom).toBeCloseTo(box(panel()).bottom - 1, 0);
    },
  );

  it.each([
    ['Esc', () => userEvent.keyboard('{Escape}')],
    ['the backdrop', clickBackdrop],
    ['RolloverClose', () => userEvent.click(button('Close'))],
  ])('without unsaved changes, %s closes right away', async (_, close) => {
    render(<Example />);
    await open();
    await close();
    await waitFor(() => expect(panel().open).toBe(false));
    expect(onClose).toHaveBeenCalledOnce();
    expect(button('Open')).toHaveFocus();
  });

  describe('with unsaved changes', () => {
    it.each([
      ['Esc', () => userEvent.keyboard('{Escape}')],
      ['the backdrop', clickBackdrop],
      ['RolloverClose', () => userEvent.click(button('Close'))],
    ])('%s asks first, in place of the footer', async (_, close) => {
      render(<Example confirmClose />);
      await open();
      await close();
      await waitFor(() => expect(question()).toBeInTheDocument());
      await settle();
      expect(panel().open).toBe(true);
      expect(onClose).not.toHaveBeenCalled();
      expect(button('Keep editing')).toHaveFocus();
      expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
      expect(await axeViolations(panel(), { contrast: true })).toEqual([]);
    });

    it('Esc pressed again and again never loses the changes', async () => {
      render(<Example confirmClose />);
      await open();
      field().focus();
      for (let i = 0; i < 6; i++) {
        await userEvent.keyboard('{Escape}');
        if (i % 2 === 0) await waitFor(() => expect(question()).toBeInTheDocument());
        else await waitFor(() => expect(question()).not.toBeInTheDocument());
      }
      await settle();
      expect(panel().open).toBe(true);
      expect(field()).toHaveFocus();
    });

    it('keep editing goes back to where the focus was', async () => {
      render(<Example confirmClose />);
      await open();
      await userEvent.click(field());
      await clickBackdrop();
      await waitFor(() => expect(question()).toBeInTheDocument());
      await userEvent.click(button('Keep editing'));
      await waitFor(() => expect(field()).toHaveFocus());
      expect(button('Save')).toBeVisible();
    });

    it('discard closes, and the question is gone the next time', async () => {
      render(<Example confirmClose />);
      await open();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(question()).toBeInTheDocument());
      await userEvent.click(button('Discard'));
      await waitFor(() => expect(panel().open).toBe(false));
      expect(onClose).toHaveBeenCalledOnce();
      await open();
      expect(question()).not.toBeInTheDocument();
      expect(button('Save')).toBeVisible();
    });

    it('Esc closes first what is open inside', async () => {
      render(
        <Example confirmClose>
          <Menu>
            <MenuTrigger>More</MenuTrigger>
            <MenuList>
              <MenuItem>Rename</MenuItem>
            </MenuList>
          </Menu>
        </Example>,
      );
      await open();
      button('More').focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(screen.getByRole('menuitem')).toHaveFocus());
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(button('More')).toHaveFocus());
      await settle();
      expect(question()).not.toBeInTheDocument();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(question()).toBeInTheDocument());
    });

    it('Esc in a dialog on top closes only that dialog', async () => {
      function Nested() {
        const [nested, setNested] = useState(false);
        return (
          <>
            <Button onClick={() => setNested(true)}>Nested</Button>
            <Dialog open={nested} onClose={() => setNested(false)} aria-label="On top">
              <Button>Inside</Button>
            </Dialog>
          </>
        );
      }
      render(
        <Example confirmClose>
          <Nested />
        </Example>,
      );
      await open();
      button('Nested').focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(button('Inside')).toHaveFocus());
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(button('Nested')).toHaveFocus());
      expect(question()).not.toBeInTheDocument();
      expect(panel().open).toBe(true);
    });

    it('without a RolloverConfirm, there is always a way out', async () => {
      render(<Example confirmClose withConfirm={false} />);
      await open();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(panel().open).toBe(false));
    });
  });
});
