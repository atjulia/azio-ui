import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Calendar } from './Calendar.js';
import type { CalendarProps } from './Calendar.js';

function Example(props: Partial<CalendarProps>) {
  return (
    <Calendar locale="en-US" previousLabel="Previous month" nextLabel="Next month" {...props} />
  );
}

const day = (name: string) => screen.getByRole('button', { name: new RegExp(`${name}, \\d{4}$`) });
const month = () => screen.getByRole('grid').getAttribute('aria-labelledby')!;
const title = () => document.getElementById(month())!.textContent;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 29, 12) });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('Calendar', () => {
  it('shows the month of the chosen day, with today marked', async () => {
    const { container } = render(<Example defaultValue="2026-12-23" />);
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(7);
    expect(screen.getByRole('columnheader', { name: 'Sunday' })).toBeInTheDocument();

    expect(day('December 23')).toHaveAttribute('aria-pressed', 'true');
    expect(day('December 23').closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(container.querySelectorAll('[aria-pressed]')).toHaveLength(1);
    expect(day('December 29')).toHaveAttribute('aria-current', 'date');
    // The same six weeks in every month, completed with the neighbors.
    expect(day('November 29')).toHaveAttribute('data-outside');
    expect(day('January 9')).toHaveAttribute('data-outside');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('without a value, starts on today', () => {
    render(<Example />);
    expect(title()).toBe('December 2026');
    expect(day('December 29')).toHaveAttribute('tabindex', '0');
  });

  it('chooses with a click, and goes to the month of the day', async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await userEvent.click(day('January 5'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-01-05');
    expect(title()).toBe('January 2027');
    expect(day('January 5')).toHaveAttribute('aria-pressed', 'true');
  });

  it('controlled, only changes when the value changes, and goes to it', async () => {
    const { rerender } = render(<Example value="2026-12-23" />);
    await userEvent.click(day('December 10'));
    expect(day('December 23')).toHaveAttribute('aria-pressed', 'true');

    rerender(<Example value="2027-03-15" />);
    expect(title()).toBe('March 2027');
    rerender(<Example value={null} />);
    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
  });

  it('the buttons change the month without choosing', async () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="2026-01-31" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(title()).toBe('February 2026');
    // There is always one day in the order of the Tab key.
    expect(day('February 28')).toHaveAttribute('tabindex', '0');
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(title()).toBe('January 2026');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('moves with the keyboard, and Enter chooses', async () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="2026-12-23" onValueChange={onValueChange} />);
    const user = userEvent.setup();
    day('December 23').focus();
    for (const [key, name] of [
      ['{ArrowRight}', 'December 24'],
      ['{ArrowDown}', 'December 31'],
      ['{ArrowDown}', 'January 7'],
      ['{ArrowLeft}', 'January 6'],
      ['{ArrowUp}', 'December 30'],
      ['{Home}', 'December 27'],
      ['{End}', 'January 2'],
      ['{PageUp}', 'December 2'],
      ['{PageDown}', 'January 2'],
      ['{Shift>}{PageUp}{/Shift}', 'January 2, 2026'],
      ['{Shift>}{PageDown}{/Shift}', 'January 2, 2027'],
    ] as const) {
      await user.keyboard(key);
      expect(document.activeElement).toHaveAccessibleName(expect.stringContaining(name) as string);
      expect(document.activeElement).toHaveAttribute('tabindex', '0');
    }
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-01-02');
  });

  it('leaves the shortcuts of the browser alone', async () => {
    render(<Example defaultValue="2026-12-23" />);
    day('December 23').focus();
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}{Meta>}{ArrowRight}{/Meta}a');
    expect(day('December 23')).toHaveFocus();
  });

  it('starts the week on another day', () => {
    render(<Example defaultValue="2026-12-23" firstDayOfWeek={1} />);
    const [header, first] = screen.getAllByRole('row');
    expect(within(header!).getAllByRole('columnheader')[0]).toHaveTextContent('Monday');
    expect(within(first!).getAllByRole('gridcell')[0]).toHaveTextContent('30');
  });

  it('does not choose days outside the limits, or the ones that are refused', async () => {
    const onValueChange = vi.fn();
    render(
      <Example
        min="2026-12-10"
        max="2026-12-28"
        isDateDisabled={(date) => date === '2026-12-25'}
        defaultValue="2026-12-24"
        onValueChange={onValueChange}
      />,
    );
    for (const name of ['December 9', 'December 25', 'December 29']) {
      expect(day(name)).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(day(name));
    }
    expect(onValueChange).not.toHaveBeenCalled();

    // The buttons stop at the last month, and the keyboard at the last day.
    const next = screen.getByRole('button', { name: 'Next month' });
    expect(next).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(next);
    expect(title()).toBe('December 2026');
    day('December 24').focus();
    await userEvent.keyboard('{PageDown}');
    expect(day('December 28')).toHaveFocus();
    // A refused day in the middle does not block the way.
    await userEvent.keyboard('{ArrowLeft>3/}');
    expect(day('December 25')).toHaveFocus();
    await userEvent.keyboard('{Enter}{ArrowLeft}');
    expect(day('December 24')).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('starts inside the limits when today is out of them', () => {
    render(<Example min="2030-05-10" />);
    expect(title()).toBe('May 2030');
    expect(day('May 10')).toHaveAttribute('tabindex', '0');
  });

  it('takes ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Example ref={ref} className="mine" id="calendar" />);
    expect(ref.current).toHaveClass('azio-calendar', 'mine');
    expect(ref.current).toHaveAttribute('id', 'calendar');
  });

  it('uses the language it is given', () => {
    render(<Example locale="pt-BR" defaultValue="2026-12-23" />);
    expect(title()).toBe('dezembro de 2026');
    expect(
      screen.getByRole('button', { name: 'quarta-feira, 23 de dezembro de 2026' }),
    ).toBeInTheDocument();
  });

  it.each([null, '', 'tomorrow', '2026-02-31'])('a limit of %j is no limit', (limit) => {
    render(<Example defaultValue="2026-12-23" min={limit} max={limit} />);
    expect(day('December 1')).not.toHaveAttribute('aria-disabled', 'true');
    expect(day('December 31')).not.toHaveAttribute('aria-disabled', 'true');
  });
});
