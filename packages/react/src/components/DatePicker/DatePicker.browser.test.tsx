import { render, screen, waitFor } from '@testing-library/react';
import type { FormEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { animationsSettled } from '../../../test/motion.js';
import { Dialog, DialogTitle } from '../Dialog/index.js';
import { DatePicker } from './DatePicker.js';
import type { DatePickerProps } from './DatePicker.js';

function Example(props: Partial<DatePickerProps>) {
  return (
    <DatePicker
      aria-label="Due date"
      locale="en-US"
      defaultValue="2026-12-09"
      openLabel="Choose a date"
      invalidMessage="Enter a valid date."
      previousLabel="Previous month"
      nextLabel="Next month"
      {...props}
    />
  );
}

const field = () => screen.getByRole('textbox', { name: 'Due date' });
const opener = () => screen.getByRole('button', { name: 'Choose a date' });
const panel = () => document.querySelector<HTMLElement>('.azio-date-picker__panel')!;
const day = (name: string) => screen.getByRole('button', { name: new RegExp(`, ${name},`) });
const focused = (name: string) => waitFor(() => expect(day(name)).toHaveFocus());

describe('DatePicker in the browser', () => {
  it('works from start to end with the keyboard', async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    field().focus();
    await pressTab();
    expect(opener()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await focused('December 9');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(opener()).toHaveFocus());
    expect(panel().matches(':popover-open')).toBe(false);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-12-16');
    expect(field()).toHaveValue('12/16/2026');
  });

  it('Esc closes without choosing, and only the calendar when it is in a Dialog', async () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose}>
        <DialogTitle>Edit</DialogTitle>
        <Example />
      </Dialog>,
    );
    await userEvent.click(opener());
    await focused('December 9');
    await userEvent.keyboard('{ArrowRight}{Escape}');
    await waitFor(() => expect(panel().matches(':popover-open')).toBe(false));
    expect(field()).toHaveValue('12/09/2026');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Edit' })).toBeVisible();
  });

  it('closes when the focus goes on to the page', async () => {
    render(
      <>
        <Example />
        <button>After</button>
      </>,
    );
    await userEvent.click(opener());
    await focused('December 9');
    await pressTab();
    await waitFor(() => expect(panel().matches(':popover-open')).toBe(false));
  });

  it('opens whole, inside the window, under the end of the field', async () => {
    render(
      <div style={{ inlineSize: 400 }}>
        <Example />
      </div>,
    );
    await userEvent.click(opener());
    await focused('December 9');
    await animationsSettled();
    const box = panel().getBoundingClientRect();
    const button = opener().getBoundingClientRect();
    expect(box.top).toBeGreaterThanOrEqual(button.bottom);
    expect(Math.abs(box.right - button.right)).toBeLessThanOrEqual(1);
    expect(box.left).toBeGreaterThanOrEqual(0);
    // Nothing to scroll: the panel has the size of the calendar.
    expect(panel().scrollWidth).toBeLessThanOrEqual(panel().clientWidth);
    expect(panel().scrollHeight).toBeLessThanOrEqual(panel().clientHeight);
  });

  it('the browser does not send the form with an invalid date, and shows the message', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Example defaultValue="" min="2026-12-08" unavailableMessage="From December 8." />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.type(field(), '12072026{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription('From December 8.');

    await userEvent.clear(field());
    await userEvent.type(field(), '12092026{Enter}');
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('typing a letter or a digit in the middle keeps the caret in place', async () => {
    render(<Example />);
    const input = field() as HTMLInputElement;
    input.focus();
    input.setSelectionRange(1, 2);
    await userEvent.keyboard('a');
    expect(input).toHaveValue('1/09/2026');
    expect(input.selectionStart).toBe(1);
    await userEvent.keyboard('1');
    expect(input).toHaveValue('11/09/2026');
    expect(input.selectionStart).toBe(2);
  });

  it('the message is under the field, and takes no room before', async () => {
    render(<Example defaultValue="" />);
    const root = field().closest('.azio-date-picker')!;
    const input = field().getBoundingClientRect();
    expect(root.getBoundingClientRect().height).toBeCloseTo(input.height, 0);
    await userEvent.type(field(), '99');
    field().blur();
    const message = await screen.findByText('Enter a valid date.');
    expect(message.getBoundingClientRect().top).toBeGreaterThan(input.bottom);
  });

  it('the text does not go under the button', () => {
    render(<Example />);
    const { paddingInlineEnd } = getComputedStyle(field());
    expect(parseFloat(paddingInlineEnd)).toBeGreaterThanOrEqual(opener().offsetWidth);
  });
});
