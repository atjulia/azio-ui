import { act, render, screen } from '@testing-library/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { Dialog, DialogTitle } from '../Dialog/index.js';
import type { DialogProps } from '../Dialog/index.js';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerTitle } from '../Drawer/index.js';
import { Toaster } from './Toaster.js';
import type { ToastPosition } from './Toaster.js';
import { clearToasts, toast } from './toastStore.js';

// Persistent: a slow machine could take longer than the countdown.
const action = { action: { label: 'Undo', onClick: () => {} }, persistent: true };

function Example({ position }: { position?: ToastPosition }) {
  return (
    <>
      <button>Page</button>
      <Toaster label="Notifications" closeLabel="Close" position={position} />
    </>
  );
}

/** A real Tab: focus from code does not count as keyboard after a click. */
const focusFront = () => {
  screen.getByRole('button', { name: 'Page' }).focus();
  return pressTab();
};
const item = (message: string) =>
  screen.getByText(message, { selector: '.azio-toast__message' }).closest('li')!;

afterEach(async () => {
  act(clearToasts);
  document.documentElement.dir = '';
  await page.viewport(800, 500);
});

describe('Toast in the browser', () => {
  it.each([
    ['top-end', 'ltr', { top: true, left: false }],
    ['top-end', 'rtl', { top: true, left: true }],
    ['bottom-start', 'ltr', { top: false, left: true }],
  ] as const)('sits in the requested corner: %s in %s', async (position, dir, expected) => {
    document.documentElement.dir = dir;
    render(<Example position={position} />);
    act(() => void toast('Saved.'));
    await animationsSettled();
    const box = item('Saved.').getBoundingClientRect();
    expect(box.top < 50).toBe(expected.top);
    expect(window.innerHeight - box.bottom < 50).toBe(!expected.top);
    expect(box.left < 50).toBe(expected.left);
  });

  it('on a narrow screen, sits at the bottom and takes the width', async () => {
    await page.viewport(360, 500);
    render(<Example />);
    act(() => void toast('Saved.'));
    await animationsSettled();
    const box = item('Saved.').getBoundingClientRect();
    expect(window.innerHeight - box.bottom).toBeLessThan(50);
    expect(box.width).toBeGreaterThan(300);
  });

  it('does not block clicks on the page around it', () => {
    render(<Example />);
    act(() => void toast('Saved.'));
    const region = screen.getByRole('region', { name: 'Notifications' }).getBoundingClientRect();
    const under = document.elementFromPoint(region.left + 2, region.top + 2);
    expect(under?.closest('.azio-toaster')).toBeNull();
  });

  it('does not take the focus from the page; on close, the focus goes on to another Toast and then returns', async () => {
    render(<Example />);
    const origin = screen.getByRole('button', { name: 'Page' });
    origin.focus();
    act(() => {
      toast('One', action);
      toast('Two', action);
    });
    expect(origin).toHaveFocus();

    item('Two').querySelector('button')!.focus();
    await userEvent.keyboard('{Escape}');
    expect(item('One')).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard('{Escape}');
    expect(origin).toHaveFocus();
  });

  it('the HTML from the server only has its place, which the browser fills', async () => {
    const error = vi.spyOn(console, 'error');
    const root = document.body.appendChild(document.createElement('div'));
    root.innerHTML = renderToString(<Example />);
    expect(root.querySelector('.azio-toaster__place')).toBeEmptyDOMElement();
    const app = await act(async () => hydrateRoot(root, <Example />));
    act(() => void toast('Saved.'));
    expect(root.querySelector('.azio-toaster')!.matches(':popover-open')).toBe(true);
    expect(root).toContainElement(item('Saved.'));
    expect(error).not.toHaveBeenCalled();
    act(() => app.unmount());
    root.remove();
    error.mockRestore();
  });

  it('on close, animates out, out of reach of the keyboard, and the others slide', async () => {
    render(<Example />);
    act(() => void toast('One', action));
    act(() => void toast('Two', action));
    await animationsSettled();
    const [first, second] = [item('One'), item('Two')];
    // With the stack opened by the focus.
    await focusFront();
    await animationsSettled();
    await Promise.all(document.getAnimations().map(({ finished }) => finished));
    const top = second.getBoundingClientRect().top;

    await userEvent.click(second.querySelector('.azio-toast__close')!);
    expect(second.inert).toBe(true);
    await vi.waitFor(() => expect(second.isConnected).toBe(false));
    // It has started to slide: it has not reached the place of the one that left yet.
    expect(first.getAnimations()).not.toHaveLength(0);
    await Promise.all(first.getAnimations().map(({ finished }) => finished));
    expect(first.getBoundingClientRect().top).toBeCloseTo(top, 0);
  });

  it.each([
    ['top-end', 1],
    ['bottom-end', -1],
  ] as const)(
    'in %s, the ones behind show only the edge, and the focus opens the stack',
    async (position, side) => {
      render(<Example position={position} />);
      for (const message of ['One', 'Two', 'Three']) act(() => void toast(message, action));
      await animationsSettled();
      const edge = (message: string) => {
        const box = item(message).getBoundingClientRect();
        return side === 1 ? box.bottom : -box.top;
      };
      expect(edge('Two') - edge('Three')).toBeCloseTo(8, 0);
      expect(edge('One') - edge('Two')).toBeCloseTo(8, 0);
      const box = item('Three').getBoundingClientRect();
      const top = document.elementFromPoint(box.left + 30, box.top + box.height / 2);
      expect(item('Three')).toContainElement(top as HTMLElement);

      await focusFront();
      expect(item('Three')).toContainElement(document.activeElement as HTMLElement);
      await animationsSettled();
      await Promise.all(document.getAnimations().map(({ finished }) => finished));
      expect(edge('Two') - edge('Three')).toBeGreaterThan(40);
      expect(item('Two').querySelector('p')).toBeVisible();
    },
  );
});

describe('Toast with a modal dialog open', () => {
  const onUndo = vi.fn();
  const undo = { action: { label: 'Undo', onClick: onUndo }, persistent: true };
  const region = () => document.querySelector<HTMLElement>('.azio-toaster')!;
  const isOpen = (name: string) =>
    screen.getByText(name, { selector: 'h2' }).closest('dialog')!.open;
  const inside = (name: string) =>
    expect.poll(() => region().closest('dialog')?.querySelector('h2')?.textContent).toBe(name);
  const inPage = () => expect.poll(() => region().closest('dialog')).toBeNull();

  afterEach(() => onUndo.mockClear());

  /** A button that opens it, and another that closes it from the application. */
  function Modal({ name, children, ...props }: DialogProps & { name: string }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Open {name}</button>
        <Dialog {...props} open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{name}</DialogTitle>
          <button onClick={() => setOpen(false)}>Leave {name}</button>
          {children}
        </Dialog>
      </>
    );
  }
  const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

  it('gets clicks, and its action runs', async () => {
    render(
      <>
        <Example />
        <Modal name="Task" />
      </>,
    );
    await click('Open Task');
    act(() => void toast('Removed.', undo));
    await click('Undo');
    expect(onUndo).toHaveBeenCalledOnce();
    expect(isOpen('Task')).toBe(true);
    await expect.poll(() => screen.queryByText('Removed.')).toBeNull();
  });

  it('one that was already in view goes along, and back, without coming in again', async () => {
    render(
      <>
        <Example />
        <Modal name="Task" />
      </>,
    );
    act(() => void toast('Removed.', undo));
    await animationsSettled();
    const shown = item('Removed.');
    await click('Open Task');
    await inside('Task');
    expect(item('Removed.')).toBe(shown);
    expect(shown.getAnimations()).toHaveLength(0);
    expect(getComputedStyle(shown).opacity).toBe('1');

    await click('Leave Task');
    await inPage();
    expect(shown.getAnimations()).toHaveLength(0);
    expect(region().matches(':popover-open')).toBe(true);
    await click('Undo');
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it('requested as the dialog closes, still comes in', async () => {
    function Form() {
      const [open, setOpen] = useState(true);
      const save = () => {
        toast('Saved.');
        setOpen(false);
      };
      return (
        <Dialog open={open}>
          <DialogTitle>Form</DialogTitle>
          <button onClick={save}>Save</button>
        </Dialog>
      );
    }
    render(
      <>
        <Example />
        <Form />
      </>,
    );
    await inside('Form');
    const entries: string[] = [];
    const onRun = ({ target, propertyName }: TransitionEvent) => {
      const element = target as HTMLElement;
      if (element.matches('.azio-toast') && !element.closest('dialog')) entries.push(propertyName);
    };
    document.addEventListener('transitionrun', onRun);
    await click('Save');
    await inPage();
    await expect.poll(() => entries).toEqual(expect.arrayContaining(['opacity', 'translate']));
    document.removeEventListener('transitionrun', onRun);
  });

  it('the announcement region is already in the dialog when the message comes', async () => {
    render(
      <>
        <Example />
        <Modal name="Task" />
      </>,
    );
    await click('Open Task');
    await inside('Task');
    const status = screen.getByRole('status');
    expect(status.closest('dialog')).not.toBeNull();
    expect(status).toBeEmptyDOMElement();
    act(() => void toast('Saved.'));
    expect(status).toHaveTextContent('Saved.');
  });

  it('Tab reaches it, and Esc closes only the Toast', async () => {
    render(
      <>
        <Example />
        <Modal name="Task" />
      </>,
    );
    await click('Open Task');
    act(() => void toast('Removed.', undo));
    screen.getByRole('button', { name: 'Leave Task' }).focus();
    await pressTab();
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => screen.queryByText('Removed.')).toBeNull();
    expect(isOpen('Task')).toBe(true);
    expect(screen.getByRole('button', { name: 'Leave Task' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => isOpen('Task')).toBe(false);
  });

  it('a click on it is not a click outside the dialog', async () => {
    render(
      <>
        <Example />
        <Modal name="Task" closedby="any" />
      </>,
    );
    await click('Open Task');
    act(() => void toast('Removed.', undo));
    await userEvent.click(screen.getByText('Removed.', { selector: '.azio-toast__message' }));
    await click('Close');
    await expect.poll(() => screen.queryByText('Removed.')).toBeNull();
    expect(isOpen('Task')).toBe(true);
  });

  it('with several, stays in the one in front, whatever their order in the page', async () => {
    render(
      <>
        <Example />
        <Modal name="Inner" />
        <Modal name="Outer">
          <button onClick={() => screen.getByText('Open Inner').click()}>Ask</button>
        </Modal>
      </>,
    );
    await click('Open Outer');
    await inside('Outer');
    await click('Ask');
    await inside('Inner');
    act(() => void toast('Removed.', undo));
    await click('Undo');
    expect(onUndo).toHaveBeenCalledOnce();
    await click('Leave Inner');
    await inside('Outer');
    await click('Leave Outer');
    await inPage();
  });

  it('works in a dialog rendered elsewhere', async () => {
    render(
      <>
        <Example />
        {createPortal(<Modal name="Task" />, document.body)}
      </>,
    );
    await click('Open Task');
    act(() => void toast('Removed.', undo));
    await click('Undo');
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it('survives a dialog that leaves the page while open', async () => {
    function Native() {
      const ref = useRef<HTMLDialogElement>(null);
      useEffect(() => ref.current!.showModal(), []);
      return (
        <dialog ref={ref}>
          <h2>Native</h2>
        </dialog>
      );
    }
    const { rerender } = render(
      <>
        <Example />
        <Native />
      </>,
    );
    await inside('Native');
    act(() => void toast('Removed.', undo));
    rerender(
      <>
        <Example />
      </>,
    );
    await inPage();
    // Opens the stack, which measures again: there is nothing to slide.
    await userEvent.hover(item('Removed.'));
    expect(region()).toHaveAttribute('data-expanded');
    expect(
      item('Removed.')
        .getAnimations()
        .filter((animation) => !(animation instanceof CSSTransition)),
    ).toEqual([]);
    await click('Undo');
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it('leaves nothing behind when the Toaster leaves the page', async () => {
    const { rerender } = render(
      <>
        <Modal name="Task" />
        <Example />
      </>,
    );
    await click('Open Task');
    await inside('Task');
    rerender(
      <>
        <Modal name="Task" />
      </>,
    );
    expect(document.querySelector('.azio-toaster, .azio-toaster__place')).toBeNull();
    await click('Leave Task');
    expect(document.querySelector('.azio-toaster, .azio-toaster__place')).toBeNull();
  });

  it.each([
    [800, 'bottom-end'],
    [360, 'bottom-end'],
    [360, 'top-end'],
  ] as const)('in a Drawer, at %i px and %s, sits above its actions', async (width, position) => {
    await page.viewport(width, 500);
    const onSave = vi.fn();
    render(
      <>
        <Example position={position} />
        <Drawer open>
          <DrawerHeader>
            <DrawerTitle>Task</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>Content</DrawerBody>
          <DrawerFooter>
            <Button onClick={onSave}>Save</Button>
          </DrawerFooter>
        </Drawer>
      </>,
    );
    act(() => void toast('Removed.', undo));
    await animationsSettled();
    const save = screen.getByRole('button', { name: 'Save' });
    const footer = save.closest('.azio-drawer-footer')!.getBoundingClientRect();
    const box = item('Removed.').getBoundingClientRect();
    expect(box.bottom).toBeLessThanOrEqual(footer.top);
    expect(footer.top - box.bottom).toBeLessThan(40);
    await userEvent.click(save);
    expect(onSave).toHaveBeenCalledOnce();
  });

  it('takes no space where it is', () => {
    render(
      <div data-testid="row" style={{ display: 'inline-flex', gap: 50 }}>
        <span style={{ inlineSize: 10 }} />
        <Toaster label="Notifications" closeLabel="Close" />
      </div>,
    );
    act(() => void toast('Saved.'));
    expect(screen.getByTestId('row').getBoundingClientRect().width).toBe(10);
  });
});
