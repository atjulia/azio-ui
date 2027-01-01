import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Toaster } from './Toaster.js';
import type { ToasterProps } from './Toaster.js';
import { clearToasts, toast } from './toastStore.js';

const setup = (props: Partial<ToasterProps> = {}) =>
  render(<Toaster label="Notifications" closeLabel="Close" {...props} />);

const show = (...args: Parameters<typeof toast>) => {
  let dismiss = () => {};
  act(() => {
    dismiss = toast(...args);
  });
  return dismiss;
};
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
// jsdom does not implement popover: to it, the region is always hidden and has no accessible name.
const region = () => screen.getByLabelText('Notifications');
/** What is hidden does not get focus, not even in jsdom. */
const reveal = () => void (region().style.display = 'block');
const messages = () =>
  Array.from(region().querySelectorAll('.azio-toast__message'), (node) => node.textContent);

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  act(clearToasts);
  vi.useRealTimers();
});

describe('Toast', () => {
  it('appears at the bottom, at the end, by default', () => {
    setup();
    expect(region()).toHaveAttribute('data-position', 'bottom-end');
  });

  it('disappears in 5 seconds', () => {
    setup();
    show('Saved.');
    wait(4999);
    expect(messages()).toEqual(['Saved.']);
    wait(1);
    expect(messages()).toEqual([]);
  });

  it('with an action, disappears in the same time; the action closes it earlier', () => {
    setup();
    const onClick = vi.fn();
    show('Archived.', { action: { label: 'Undo', onClick } });
    wait(4999);
    expect(messages()).toEqual(['Archived.']);
    wait(1);
    expect(messages()).toEqual([]);

    show('Archived.', { action: { label: 'Undo', onClick } });
    fireEvent.click(screen.getByText('Undo'));
    expect(onClick).toHaveBeenCalledOnce();
    expect(messages()).toEqual([]);
  });

  it('persistent, stays until it is closed', () => {
    setup();
    show('Connection lost.', { persistent: true });
    wait(60_000);
    expect(messages()).toEqual(['Connection lost.']);
    fireEvent.click(screen.getByLabelText('Close'));
    expect(messages()).toEqual([]);
  });

  it('with the pointer over it or the tab hidden, the countdown stops and then starts again', () => {
    setup();
    show('Saved.');
    wait(4000);
    fireEvent.pointerMove(region());
    wait(60_000);
    expect(messages()).toEqual(['Saved.']);
    fireEvent.pointerLeave(region());

    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    wait(60_000);
    expect(messages()).toEqual(['Saved.']);
    hidden.mockRestore();
    fireEvent(document, new Event('visibilitychange'));

    wait(4999);
    expect(messages()).toEqual(['Saved.']);
    wait(1);
    expect(messages()).toEqual([]);
  });

  it('stacks all of them, with the newest in front, and none waits its turn', () => {
    setup();
    for (const message of ['1', '2', '3', '4', '5']) show(message);
    expect(messages()).toEqual(['5', '4', '3', '2', '1']);
    const front = region().querySelectorAll('[data-front]');
    expect(front).toHaveLength(1);
    expect(front[0]).toHaveTextContent('5');
    expect(region().querySelectorAll('[data-buried]')).toHaveLength(2);

    wait(5000);
    expect(messages()).toEqual([]);
  });

  it('the pointer opens the stack; on touch, it only closes with a touch outside', () => {
    setup();
    show('1');
    show('2');
    expect(region()).not.toHaveAttribute('data-expanded');
    fireEvent.pointerMove(region());
    expect(region()).toHaveAttribute('data-expanded');
    fireEvent.pointerLeave(region());
    expect(region()).not.toHaveAttribute('data-expanded');

    fireEvent.pointerDown(region());
    expect(region()).toHaveAttribute('data-expanded');
    fireEvent.pointerDown(document.body);
    expect(region()).not.toHaveAttribute('data-expanded');
  });

  it('the returned function closes the Toast', () => {
    setup();
    const dismiss = show('Sending…');
    act(dismiss);
    expect(messages()).toEqual([]);
  });

  it('announces the text in a region that already existed, and only once', () => {
    setup();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    show('Archived.', { action: { label: 'Undo', onClick: () => {} } });
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('Archived. Undo');
    wait(1000);
    expect(status).toBeEmptyDOMElement();
    expect(messages()).toEqual(['Archived.']);
  });

  it('has no accessibility violations', async () => {
    vi.useRealTimers();
    const { container } = setup();
    show('Saved.', { variant: 'success' });
    expect(await axeViolations(container)).toEqual([]);
  });

  it('Esc closes the one with the focus; the focus goes to another and then returns', () => {
    render(<button>Page</button>);
    setup();
    reveal();
    const page = screen.getByText('Page');
    const action = { label: 'Act', onClick: () => {} };
    show('One', { action });
    show('Two', { action });
    const item = (message: string) => screen.getByText(message, { selector: 'p' }).closest('li')!;

    act(() => page.focus());
    act(() => item('Two').querySelector('button')!.focus());
    expect(region()).toHaveAttribute('data-expanded');
    fireEvent.keyDown(document.activeElement!, { key: 'a' });
    expect(messages()).toEqual(['Two', 'One']);

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(messages()).toEqual(['One']);
    expect(item('One')).toContainElement(document.activeElement as HTMLElement);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(page).toHaveFocus();
    expect(region()).not.toHaveAttribute('data-expanded');
  });

  it('focus on it stops the countdown, which resumes when the focus leaves', () => {
    setup();
    reveal();
    show('Saved.');
    const close = screen.getByLabelText('Close');
    act(() => close.focus());
    wait(60_000);
    expect(messages()).toEqual(['Saved.']);
    act(() => close.blur());
    wait(5000);
    expect(messages()).toEqual([]);
  });

  it('the close button closes only its own', () => {
    setup();
    show('One');
    show('Two');
    fireEvent.click(screen.getAllByLabelText('Close')[1]!);
    expect(messages()).toEqual(['Two']);
  });

  it('shows what was requested before the Toaster was on the page', () => {
    show('Early.');
    setup();
    expect(messages()).toEqual(['Early.']);
  });
});
