import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { Input } from '../Input/index.js';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './Dialog.js';
import type { DialogProps } from './Dialog.js';

function Example({ children, ...props }: DialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Dialog {...props} open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description.</DialogDescription>
        {children}
        <DialogActions>
          <DialogClose>Cancel</DialogClose>
          <Button>Confirm</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

const dialog = () => document.querySelector('dialog')!;
const button = (name: string) => screen.getByRole('button', { name });

/** Opens with the keyboard: in Safari, a click does not focus the button. */
async function open() {
  button('Open').focus();
  await userEvent.keyboard('{Enter}');
  await waitFor(() => expect(dialog()).toHaveAttribute('open'));
  await Promise.all(
    dialog()
      .getAnimations()
      .map((animation) => animation.finished),
  );
}

/** Time for an unwanted close to happen, before asserting that it did not. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

const clickAt = (x: number, y: number) =>
  userEvent.click(page.elementLocator(document.documentElement), {
    position: { x, y },
    force: true,
  });

describe('Dialog in the browser', () => {
  it('opens as a modal, with the focus on the first button', async () => {
    render(<Example />);
    await open();
    expect(dialog().matches(':modal')).toBe(true);
    expect(button('Cancel')).toHaveFocus();
  });

  it('the element behind it does not get focus while it is open', async () => {
    render(<Example />);
    const opener = button('Open');
    await open();
    for (let i = 0; i < 5; i++) {
      await userEvent.keyboard('{Tab}');
      expect(opener).not.toHaveFocus();
    }
    opener.focus();
    expect(opener).not.toHaveFocus();
  });

  it('Esc closes it, returns the focus to the opener and allows reopening', async () => {
    render(<Example />);
    await open();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog()).not.toHaveAttribute('open'));
    expect(button('Open')).toHaveFocus();
    await open();
    expect(dialog()).toHaveAttribute('open');
  });

  it('unmounting while open returns the focus', async () => {
    function Unmounting() {
      const [mounted, setMounted] = useState(false);
      return (
        <>
          <Button onClick={() => setMounted(true)}>Open</Button>
          {mounted && (
            <Dialog open aria-label="Notice">
              <Button onClick={() => setMounted(false)}>Remove</Button>
            </Dialog>
          )}
        </>
      );
    }
    render(<Unmounting />);
    button('Open').focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(button('Remove')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(button('Open')).toHaveFocus());
  });

  it('locks the page scroll only while open', async () => {
    render(<Example />);
    const overflow = () => getComputedStyle(document.documentElement).overflowY;
    expect(overflow()).toBe('visible');
    await open();
    expect(overflow()).toBe('hidden');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(overflow()).toBe('visible'));
  });

  it('long content opens at the top, with the actions visible', async () => {
    render(
      <Example>
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i}>Paragraph {i}</p>
        ))}
      </Example>,
    );
    await open();
    expect(dialog().scrollTop).toBe(0);
    expect(button('Cancel').getBoundingClientRect().bottom).toBeLessThanOrEqual(
      dialog().getBoundingClientRect().bottom,
    );
  });

  it('a focused field is never behind the sticky footer', async () => {
    render(
      <Example>
        {Array.from({ length: 15 }, (_, i) => (
          <p key={i}>
            <Input aria-label={`Field ${i}`} />
          </p>
        ))}
      </Example>,
    );
    await open();
    const footer = document.querySelector('.azio-dialog-actions')!;
    for (let i = 0; i < 15; i++) {
      const input = screen.getByRole('textbox', { name: `Field ${i}` });
      expect(input).toHaveFocus();
      expect(input.getBoundingClientRect().bottom).toBeLessThan(footer.getBoundingClientRect().top);
      await userEvent.keyboard('{Tab}');
    }
  });

  describe.each([
    ['native', false],
    ['fallback', true],
  ])('closedby %s', (_, withoutSupport) => {
    const original = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'closedBy');

    function setup() {
      if (!withoutSupport) return;
      // Simulates a browser without the attribute: no property, and no value reaching the DOM.
      delete (HTMLDialogElement.prototype as { closedBy?: string }).closedBy;
      const setAttribute = Element.prototype.setAttribute;
      vi.spyOn(HTMLDialogElement.prototype, 'setAttribute').mockImplementation(function (
        this: HTMLDialogElement,
        name,
        value,
      ) {
        if (name !== 'closedby') setAttribute.call(this, name, value);
      });
    }

    afterEach(() => {
      vi.restoreAllMocks();
      if (original) Object.defineProperty(HTMLDialogElement.prototype, 'closedBy', original);
    });

    it('default: a click on the backdrop does not close it', async () => {
      setup();
      render(<Example />);
      await open();
      await clickAt(5, 5);
      await settle();
      expect(dialog()).toHaveAttribute('open');
    });

    it('any: closes with a click on the backdrop, but not on the padding', async () => {
      setup();
      render(<Example closedby="any" />);
      await open();
      const box = dialog().getBoundingClientRect();
      await clickAt(box.left + 6, box.top + 6);
      await settle();
      expect(dialog()).toHaveAttribute('open');
      await clickAt(5, 5);
      await waitFor(() => expect(dialog()).not.toHaveAttribute('open'));
    });

    it('none: repeated Esc does not close it', async () => {
      setup();
      render(<Example closedby="none" />);
      await open();
      for (let i = 0; i < 3; i++) await userEvent.keyboard('{Escape}');
      await settle();
      expect(dialog()).toHaveAttribute('open');
    });
  });
});

describe('DialogHeader', () => {
  it('stays in view with its close button, and never covers the focused field', async () => {
    render(
      <Dialog open>
        <DialogHeader>
          <DialogTitle>Title</DialogTitle>
          <DialogClose label="Close" />
        </DialogHeader>
        {Array.from({ length: 20 }, (_, i) => (
          <p key={i}>
            <Input aria-label={`Field ${i}`} />
          </p>
        ))}
      </Dialog>,
    );
    await animationsSettled();
    const header = document.querySelector('.azio-dialog-header')!;
    const top = header.getBoundingClientRect().top;
    screen.getByRole('textbox', { name: 'Field 19' }).focus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    dialog().scrollTop = dialog().scrollHeight;
    expect(header.getBoundingClientRect().top).toBeCloseTo(top, 0);
    for (let i = 17; i >= 0; i--) {
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      const input = screen.getByRole('textbox', { name: `Field ${i}` });
      expect(input).toHaveFocus();
      expect(input.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        header.getBoundingClientRect().bottom,
      );
    }
    await userEvent.click(button('Close'));
    await waitFor(() => expect(dialog()).not.toHaveAttribute('open'));
  });
});
