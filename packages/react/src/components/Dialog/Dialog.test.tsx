import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, createRef, useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installDialogStub } from '../../../test/dialog.js';
import { Button } from '../Button/index.js';
import { Dialog, DialogActions, DialogClose, DialogDescription, DialogTitle } from './Dialog.js';
import type { DialogProps } from './Dialog.js';

beforeAll(installDialogStub);

function Content({ onCancelClick }: { onCancelClick?: (event: React.MouseEvent) => void }) {
  return (
    <>
      <DialogTitle>Delete project?</DialogTitle>
      <DialogDescription>This action cannot be undone.</DialogDescription>
      <DialogActions>
        <DialogClose onClick={onCancelClick}>Cancel</DialogClose>
      </DialogActions>
    </>
  );
}

function Controlled({ onClose, ...props }: DialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Button onClick={() => setOpen(false)}>Close from outside</Button>
      <Dialog
        {...props}
        open={open}
        onClose={(event) => {
          onClose?.(event);
          setOpen(false);
        }}
      >
        <Content />
      </Dialog>
    </>
  );
}

const click = (name: string) =>
  userEvent.setup().click(screen.getByRole('button', { name, hidden: true }));

describe('Dialog', () => {
  it('stays out of the accessibility tree while closed', () => {
    render(<Controlled />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens with its name and description from the title and the description', async () => {
    render(<Controlled />);
    await click('Open');
    const dialog = screen.getByRole('dialog', { name: 'Delete project?' });
    expect(dialog).toHaveAccessibleDescription('This action cannot be undone.');
  });

  it('opens with showModal, not with the open attribute', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    render(
      <Dialog open aria-label="Notice">
        Text
      </Dialog>,
    );
    expect(showModal).toHaveBeenCalledOnce();
    showModal.mockRestore();
  });

  it('DialogClose closes it, calls onClose once and allows reopening', async () => {
    const onClose = vi.fn();
    render(<Controlled onClose={onClose} />);
    await click('Open');
    await click('Cancel');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledOnce();
    await click('Open');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('does not call onClose when the application closes it', async () => {
    const onClose = vi.fn();
    render(<Controlled onClose={onClose} />);
    await click('Open');
    await click('Close from outside');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('preventDefault on DialogClose keeps it open', async () => {
    render(
      <Dialog open>
        <Content onCancelClick={(event) => event.preventDefault()} />
      </Dialog>,
    );
    await click('Cancel');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('uncontrolled: opens and closes through the ref', async () => {
    const ref = createRef<HTMLDialogElement>();
    const onClose = vi.fn();
    render(
      <Dialog ref={ref} onClose={onClose}>
        <Content />
      </Dialog>,
    );
    act(() => ref.current?.showModal());
    expect(screen.getByRole('dialog')).toBe(ref.current);
    await click('Cancel');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not react to the close of a nested dialog', () => {
    const onOuterClose = vi.fn();
    render(
      <Dialog open aria-label="Outer" onClose={onOuterClose}>
        <Dialog open aria-label="Inner" />
      </Dialog>,
    );
    fireEvent(screen.getByRole('dialog', { name: 'Inner' }), new Event('close'));
    expect(onOuterClose).not.toHaveBeenCalled();
  });

  it('in StrictMode, mounting already open does not fire onClose', async () => {
    const onClose = vi.fn();
    render(
      <StrictMode>
        <Dialog open onClose={onClose}>
          <Content />
        </Dialog>
      </StrictMode>,
    );
    await act(async () => {});
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closedby="none" cancels Esc where the attribute is not supported', () => {
    render(
      <Dialog open closedby="none" aria-label="Notice">
        Text
      </Dialog>,
    );
    const cancel = new Event('cancel', { cancelable: true });
    fireEvent(screen.getByRole('dialog'), cancel);
    expect(cancel.defaultPrevented).toBe(true);
  });

  it('parts outside a Dialog fail with a clear message', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<DialogTitle>Title</DialogTitle>)).toThrow(/inside a Dialog/);
    consoleError.mockRestore();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Dialog open role="alertdialog">
        <Content />
      </Dialog>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  describe('closedby in browsers that do not implement it', () => {
    const open = (closedby: DialogProps['closedby']) => {
      const onClose = vi.fn();
      const view = render(
        <Dialog open closedby={closedby} onClose={onClose}>
          <DialogTitle>Title</DialogTitle>
        </Dialog>,
      );
      const dialog = screen.getByRole<HTMLDialogElement>('dialog');
      dialog.getBoundingClientRect = () => new DOMRect(100, 100, 200, 200);
      return { ...view, dialog };
    };
    const INSIDE = { clientX: 150, clientY: 150 };
    const OUTSIDE = { clientX: 10, clientY: 10 };
    const cancel = (dialog: HTMLElement) =>
      fireEvent(dialog, new Event('cancel', { cancelable: true }));

    it('none: cancels Esc, but not the one from a nested dialog or other keys', () => {
      const { dialog, unmount } = open('none');
      expect(cancel(dialog)).toBe(false);
      expect(fireEvent.keyDown(dialog, { key: 'Escape' })).toBe(false);
      expect(fireEvent.keyDown(dialog, { key: 'a' })).toBe(true);
      const nested = new Event('cancel', { cancelable: true, bubbles: true });
      expect(fireEvent(screen.getByText('Title'), nested)).toBe(true);

      unmount();
      expect(cancel(dialog)).toBe(true);
    });

    it('any: closes only when the click starts and ends on the backdrop', () => {
      const { dialog } = open('any');
      fireEvent.pointerDown(dialog, INSIDE);
      fireEvent.click(dialog, OUTSIDE);
      expect(dialog).toHaveAttribute('open');
      fireEvent.pointerDown(dialog, OUTSIDE);
      fireEvent.click(dialog, INSIDE);
      expect(dialog).toHaveAttribute('open');
      fireEvent.pointerDown(dialog, OUTSIDE);
      fireEvent.click(dialog, OUTSIDE);
      expect(dialog).not.toHaveAttribute('open');
    });

    it('closerequest: does not interfere with Esc or the click', () => {
      const { dialog } = open('closerequest');
      expect(cancel(dialog)).toBe(true);
      fireEvent.pointerDown(dialog, OUTSIDE);
      fireEvent.click(dialog, OUTSIDE);
      expect(dialog).toHaveAttribute('open');
    });
  });
});
