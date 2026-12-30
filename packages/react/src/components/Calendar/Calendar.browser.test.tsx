import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { Calendar } from './Calendar.js';
import type { CalendarProps } from './Calendar.js';

function Example(props: Partial<CalendarProps>) {
  return (
    <Calendar
      locale="en-US"
      defaultValue="2026-12-23"
      previousLabel="Previous month"
      nextLabel="Next month"
      {...props}
    />
  );
}

const day = (name: string) => screen.getByRole('button', { name: new RegExp(`${name}, \\d{4}$`) });

describe('Calendar in the browser', () => {
  it('is three stops for the Tab key: the two buttons and one day', async () => {
    render(
      <>
        <button>Before</button>
        <Example />
        <button>After</button>
      </>,
    );
    screen.getByRole('button', { name: 'Before' }).focus();
    for (const name of [/^Previous/, /^Next/, /December 23/, /^After/]) {
      await pressTab();
      expect(screen.getByRole('button', { name })).toHaveFocus();
    }
  });

  it('at the last day, the arrow stays, and the calendar still follows the application', async () => {
    const { rerender } = render(<Example value="2026-12-23" max="2026-12-24" />);
    day('December 23').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(day('December 24')).toHaveFocus();
    act(() => day('December 24').blur());
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    rerender(<Example value="2026-10-05" max="2026-12-24" />);
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(day('October 5')).toBeVisible();
    // Nobody is using the keyboard in it.
    expect(document.body).toHaveFocus();
  });

  it('the arrow goes back from a day that cannot be chosen', async () => {
    render(<Example isDateDisabled={(day) => day === '2026-12-24'} />);
    await userEvent.click(day('December 24'), { force: true });
    expect(day('December 24')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(day('December 23')).toHaveFocus();
  });

  it('the focus follows the keyboard into another month', async () => {
    render(<Example />);
    day('December 23').focus();
    await userEvent.keyboard('{PageDown}');
    expect(day('January 23')).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(day('December 27')).toHaveFocus();
  });

  it('from right to left, the arrows go to the day on that side', async () => {
    document.documentElement.dir = 'rtl';
    render(<Example />);
    const left = (name: string) => day(name).getBoundingClientRect().left;
    expect(left('December 24')).toBeLessThan(left('December 23'));
    day('December 23').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(day('December 24')).toHaveFocus();
  });

  it('keeps its size between months, and shrinks when there is no room', async () => {
    const { rerender } = render(<Example data-testid="calendar" />);
    const calendar = screen.getByTestId('calendar');
    const { width, height } = calendar.getBoundingClientRect();
    // From five weeks to four, the fewest there are.
    rerender(<Example data-testid="calendar" value="2026-02-10" />);
    expect(screen.getByRole('grid', { name: 'February 2026' })).toBeInTheDocument();
    expect(calendar.getBoundingClientRect()).toMatchObject({ width, height });

    rerender(
      <div style={{ inlineSize: 200 }}>
        <Example data-testid="narrow" />
      </div>,
    );
    const narrow = screen.getByTestId('narrow');
    expect(narrow.getBoundingClientRect().width).toBeLessThanOrEqual(200);
    expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth);
    // Above the 24px of WCAG 2.5.8.
    expect(day('December 23').offsetWidth).toBeGreaterThanOrEqual(24);
  });

  it('hydrates without a difference to the server, and then marks today', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const container = document.createElement('div');
    document.body.append(container);
    const element = <Example defaultValue="" />;
    container.innerHTML = renderToString(element);
    expect(container.querySelector('[aria-current]')).toBeNull();
    const root = await act(async () => hydrateRoot(container, element));
    expect(container.querySelector('[aria-current="date"]')).toHaveAttribute('tabindex', '0');
    expect(error).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
    error.mockRestore();
  });
});
