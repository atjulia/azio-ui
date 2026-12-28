import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { animationsSettled } from '../../../test/motion.js';
import { Dialog, DialogTitle } from '../Dialog/index.js';
import { Toaster } from './Toaster.js';
import type { ToastPosition } from './Toaster.js';
import { clearToasts, toast } from './toastStore.js';

const action = { label: 'Undo', onClick: () => {} };

function Example({ position, dialog = false }: { position?: ToastPosition; dialog?: boolean }) {
  return (
    <>
      <button>Page</button>
      <Toaster label="Notifications" closeLabel="Close" position={position} />
      <Dialog open={dialog}>
        <DialogTitle>Dialog</DialogTitle>
      </Dialog>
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
      toast('One', { action });
      toast('Two', { action });
    });
    expect(origin).toHaveFocus();

    item('Two').querySelector('button')!.focus();
    await userEvent.keyboard('{Escape}');
    expect(item('One')).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard('{Escape}');
    expect(origin).toHaveFocus();
  });

  it('appears in front of a modal dialog', async () => {
    const { rerender } = render(<Example />);
    rerender(<Example dialog />);
    const region = screen.getByRole('region', { name: 'Notifications', hidden: true });
    let reopened = false;
    region.addEventListener('beforetoggle', (event) => {
      reopened ||= event.newState === 'open';
    });
    act(() => void toast('Saved.'));
    expect(reopened).toBe(true);
    expect(region.matches(':popover-open')).toBe(true);
  });

  it('on close, animates out, out of reach of the keyboard, and the others slide', async () => {
    render(<Example />);
    act(() => void toast('One', { action }));
    act(() => void toast('Two', { action }));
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
      for (const message of ['One', 'Two', 'Three']) act(() => void toast(message, { action }));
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
