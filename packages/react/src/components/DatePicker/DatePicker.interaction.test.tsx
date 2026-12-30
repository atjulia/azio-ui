import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, createRef, useState } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installPopoverStub } from '../../../test/popover.js';
import { Field, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { DatePicker } from './DatePicker.js';
import type { DatePickerProps } from './DatePicker.js';

beforeAll(() => {
  installPopoverStub();
});
afterAll(() => {
  vi.unstubAllGlobals();
});

function Example(props: Partial<DatePickerProps>) {
  return (
    <DatePicker
      aria-label="Due date"
      locale="pt-BR"
      openLabel="Choose a date"
      previousLabel="Previous month"
      nextLabel="Next month"
      {...props}
    />
  );
}

const field = () => screen.getByRole('textbox', { name: 'Due date' });
const opener = () => screen.getByRole('button', { name: 'Choose a date' });
const day = (name: string) => screen.getByRole('button', { name: new RegExp(`, ${name}`) });

describe('DatePicker', () => {
  it('shows the date as the language writes it', async () => {
    const { container } = render(<Example defaultValue="2026-12-09" />);
    expect(field()).toHaveValue('09/12/2026');
    expect(opener()).toHaveAttribute('aria-expanded', 'false');
    // Nothing of the calendar before it opens.
    expect(container.querySelector('table')).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('gives the date while typing, and null halfway', async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await userEvent.type(field(), '1/2/2026');
    expect(onValueChange.mock.calls).toEqual([[null], ['2026-02-01']]);
    expect(field()).toHaveValue('1/2/2026');
    await userEvent.tab();
    expect(field()).toHaveValue('01/02/2026');

    await userEvent.clear(field());
    expect(onValueChange).toHaveBeenLastCalledWith('');
  });

  it('keeps what is not a date, for the person to correct', async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await userEvent.type(field(), '31/02/2026');
    await userEvent.tab();
    expect(field()).toHaveValue('31/02/2026');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('chooses in the calendar, which opens on the date and closes afterwards', async () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="2026-12-09" onValueChange={onValueChange} />);
    await userEvent.click(opener());
    expect(opener()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeInTheDocument();
    expect(day('9 de dezembro')).toHaveFocus();

    await userEvent.click(day('15 de dezembro'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-12-15');
    expect(field()).toHaveValue('15/12/2026');
    expect(opener()).toHaveAttribute('aria-expanded', 'false');
    expect(opener()).toHaveFocus();
  });

  it('closes on the same day too, without a change', async () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="2026-12-09" onValueChange={onValueChange} />);
    await userEvent.click(opener());
    await userEvent.click(day('9 de dezembro'));
    expect(opener()).toHaveAttribute('aria-expanded', 'false');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('opens again on the month of the date, not on the last one visited', async () => {
    render(<Example defaultValue="2026-12-09" />);
    await userEvent.click(opener());
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    await userEvent.click(opener());
    await userEvent.click(opener());
    expect(screen.getByRole('grid', { name: 'dezembro de 2026' })).toBeInTheDocument();
  });

  it.each([
    ['keeps null', (value: string | null) => value],
    ['turns null into empty', (value: string | null) => value ?? ''],
  ])('controlled by an application that %s', async (_, store) => {
    function App() {
      const [value, setValue] = useState<string | null>('2026-12-09');
      return (
        <>
          <Example value={value} onValueChange={(next) => setValue(store(next))} />
          <button onClick={() => setValue('2027-01-05')}>Next delivery</button>
          <button onClick={() => setValue('')}>Clear</button>
        </>
      );
    }
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    // Typing over a date: halfway, the text stays as it is.
    await userEvent.type(field(), '{Backspace}');
    expect(field()).toHaveValue('09/12/202');
    await userEvent.type(field(), '8');
    expect(field()).toHaveValue('09/12/2028');

    await userEvent.click(screen.getByRole('button', { name: 'Next delivery' }));
    expect(field()).toHaveValue('05/01/2027');
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(field()).toHaveValue('');
    await userEvent.type(field(), '3');
    expect(field()).toHaveValue('3');
  });

  it('an application that keeps null can clear what is not a date', async () => {
    function App() {
      const [value, setValue] = useState<string | null>('');
      return (
        <>
          <Example value={value} onValueChange={setValue} />
          <button onClick={() => setValue('')}>Clear</button>
        </>
      );
    }
    render(<App />);
    await userEvent.type(field(), 'soon');
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(field()).toHaveValue('');
  });

  it('controlled, goes back to the value the application kept', async () => {
    render(<Example value="2026-12-09" />);
    await userEvent.clear(field());
    await userEvent.type(field(), '1/1/2027');
    await userEvent.tab();
    expect(field()).toHaveValue('09/12/2026');
  });

  it('rewrites the date when the language changes', () => {
    const { rerender } = render(<Example defaultValue="2026-12-09" />);
    rerender(<Example defaultValue="2026-12-09" locale="en-US" />);
    expect(field()).toHaveValue('12/09/2026');
  });

  it('sends the date in a form, or the text that is not one', async () => {
    render(
      <form aria-label="Order">
        <Example name="due" defaultValue="2026-12-09" />
      </form>,
    );
    const sent = () => new FormData(screen.getByRole('form')).getAll('due');
    expect(sent()).toEqual(['2026-12-09']);
    await userEvent.type(field(), '{Backspace}');
    expect(sent()).toEqual(['09/12/202']);
    await userEvent.clear(field());
    expect(sent()).toEqual(['']);
  });

  it('goes back to the initial date when the form is reset', async () => {
    render(
      <form aria-label="Order">
        <Example name="due" defaultValue="2026-12-09" />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    for (const typed of ['1/1/2027', 'soon']) {
      await userEvent.clear(field());
      await userEvent.type(field(), typed);
      act(() => form.reset());
      expect(field()).toHaveValue('09/12/2026');
      expect(new FormData(form).get('due')).toBe('2026-12-09');
    }
  });

  it('follows the Field', async () => {
    const { container } = render(
      <Field invalid required disabled>
        <Label>Due date</Label>
        <Example aria-label={undefined} name="due" />
        <FieldError>Enter a date, such as 29/12/2026.</FieldError>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: /Due date/ });
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toBeDisabled();
    expect(input).toHaveAccessibleDescription('Enter a date, such as 29/12/2026.');
    expect(opener()).toBeDisabled();
    expect(container.querySelector('input[type="hidden"]')).toBeDisabled();
  });

  it('read-only, does not open the calendar', () => {
    render(<Example readOnly defaultValue="2026-12-09" />);
    expect(field()).toHaveAttribute('readonly');
    expect(opener()).toBeDisabled();
  });

  it('passes the limits on to the calendar, and lets the application check what is typed', async () => {
    const onValueChange = vi.fn();
    render(<Example min="2026-12-10" defaultValue="2026-12-15" onValueChange={onValueChange} />);
    await userEvent.click(opener());
    expect(day('9 de dezembro')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.clear(field());
    await userEvent.type(field(), '09122026');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-09');
  });

  it('ref and attributes go to the input; className and style, to the container', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Example ref={ref} id="due" className="mine" style={{ maxWidth: 200 }} />);
    expect(ref.current).toBe(field());
    expect(field()).toHaveAttribute('id', 'due');
    expect(field().parentElement).toHaveClass('azio-input-group', 'mine');
    expect(field().parentElement).toHaveStyle({ maxWidth: '200px' });
  });
});
