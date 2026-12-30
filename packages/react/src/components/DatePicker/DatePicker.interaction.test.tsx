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
      invalidMessage="Enter a valid date."
      previousLabel="Previous month"
      nextLabel="Next month"
      {...props}
    />
  );
}

const field = () => screen.getByRole('textbox', { name: 'Due date' });
const opener = () => screen.getByRole('button', { name: 'Choose a date' });
const day = (name: string) => screen.getByRole('button', { name: new RegExp(`, ${name}`) });

/** `toBeValid` would also look at what holds the form, which is there from the first digit. */
function expectNoError() {
  expect(field()).not.toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
}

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

  it('says how the language writes a date, unless the application says something else', () => {
    const { rerender } = render(<Example />);
    expect(field()).toHaveAttribute('placeholder', 'dd/mm/aaaa');
    rerender(<Example locale="en-US" />);
    expect(field()).toHaveAttribute('placeholder', 'mm/dd/yyyy');
    rerender(<Example placeholder="Any day" />);
    expect(field()).toHaveAttribute('placeholder', 'Any day');
  });

  it('only takes digits, and puts the separators in', async () => {
    render(<Example />);
    await userEvent.type(field(), 'a29b12');
    expect(field()).toHaveValue('29/12');
    // Going back is not fought.
    await userEvent.type(field(), '{Backspace}{Backspace}{Backspace}');
    expect(field()).toHaveValue('29');
    await userEvent.type(field(), '12202699');
    expect(field()).toHaveValue('29/12/2026');
  });

  it('in the middle of the text, keeps the caret and does not move the rest', async () => {
    render(<Example defaultValue="2026-12-29" />);
    await userEvent.type(field(), 'x1', { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(field()).toHaveValue('219/12/2026');
    expect((field() as HTMLInputElement).selectionStart).toBe(2);
  });

  it('on leaving, explains what is not a date and keeps it, until it is corrected', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Example onValueChange={onValueChange} />);
    await userEvent.type(field(), '40000000');
    // Not while typing.
    expectNoError();
    await userEvent.tab();
    expect(field()).toHaveValue('40/00/0000');
    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription('Enter a valid date.');
    expect(screen.getByRole('status')).toHaveTextContent('Enter a valid date.');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.clear(field());
    expectNoError();
    // A new date starts without the error.
    await userEvent.type(field(), '31022026');
    expectNoError();
    await userEvent.tab();
    expect(field()).toBeInvalid();
    await userEvent.type(field(), '{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}');
    expect(field()).toBeInvalid();
    await userEvent.type(field(), '{Backspace}{Backspace}3/2026');
    expect(field()).toHaveValue('31/3/2026');
    expectNoError();
  });

  it('an empty field is not an error, and does not hold the form', async () => {
    render(
      <form aria-label="Task">
        <Example />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    await userEvent.click(field());
    await userEvent.tab();
    expectNoError();
    expect(form.checkValidity()).toBe(true);
  });

  it('when required, an empty field does not turn the next digit into an error', async () => {
    render(
      <form aria-label="Task">
        <Example required />
      </form>,
    );
    act(() => void screen.getByRole<HTMLFormElement>('form').checkValidity());
    await userEvent.type(field(), '2');
    expectNoError();
  });

  it('refuses to send the form halfway through a date, and says why', async () => {
    const onInvalid = vi.fn();
    render(
      <form aria-label="Task">
        <Example onInvalid={onInvalid} />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    await userEvent.type(field(), '2912');
    expectNoError();
    act(() => expect(form.checkValidity()).toBe(false));
    expect(onInvalid).toHaveBeenCalledOnce();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription('Enter a valid date.');
    await userEvent.type(field(), '2026');
    expectNoError();
    expect(form.checkValidity()).toBe(true);
  });

  it('explains a date that cannot be chosen, and the calendar corrects it', async () => {
    const onValueChange = vi.fn();
    const limits = {
      min: '2026-12-08',
      max: '2026-12-30',
      isDateDisabled: (day: string) => day === '2026-12-25',
      onValueChange,
    };
    const { rerender } = render(
      <Example {...limits} unavailableMessage="Choose from 8 to 30, except on the 25th." />,
    );
    for (const typed of ['07122026', '31122026', '25122026']) {
      await userEvent.clear(field());
      await userEvent.type(field(), typed);
      await userEvent.tab();
      expect(field(), typed).toHaveAccessibleDescription(
        'Choose from 8 to 30, except on the 25th.',
      );
    }
    // The application still knows which one it is.
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-25');
    rerender(<Example {...limits} />);
    expect(field()).toHaveAccessibleDescription('Enter a valid date.');

    await userEvent.click(opener());
    await userEvent.click(day('15 de dezembro'));
    expect(field()).toBeValid();
    expect(field()).not.toHaveAccessibleDescription();
  });

  it('the help text is only there when asked for, and is read before the error', async () => {
    const { rerender } = render(<Example />);
    expect(field()).not.toHaveAccessibleDescription();
    rerender(<Example description="A working day." />);
    expect(field()).toHaveAccessibleDescription('A working day.');
    await userEvent.type(field(), '40');
    await userEvent.tab();
    expect(field()).toHaveAccessibleDescription('A working day. Enter a valid date.');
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
    await userEvent.type(field(), '40');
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
    for (const typed of ['1/1/2027', '40']) {
      await userEvent.clear(field());
      await userEvent.type(field(), typed);
      await userEvent.tab();
      act(() => form.reset());
      expect(field()).toHaveValue('09/12/2026');
      expect(new FormData(form).get('due')).toBe('2026-12-09');
      // The error of before the reset does not come back with the first digit.
      await userEvent.type(field(), '{Backspace}');
      expectNoError();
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

  it('a limit that is still empty, as when another field gives it, is no limit', async () => {
    const { rerender } = render(<Example min="" max="" defaultValue="2026-12-15" />);
    const input = screen.getByRole('textbox');
    act(() => input.focus());
    act(() => input.blur());
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    rerender(<Example min="2026-12-20" max="" defaultValue="2026-12-15" />);
    act(() => input.focus());
    act(() => input.blur());
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('passes the limits on to the calendar', async () => {
    render(<Example min="2026-12-10" defaultValue="2026-12-15" />);
    await userEvent.click(opener());
    expect(day('9 de dezembro')).toHaveAttribute('aria-disabled', 'true');
  });

  it('ref and attributes go to the input; className and style, to the container', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Example ref={ref} id="due" className="mine" style={{ maxWidth: 200 }} />);
    expect(ref.current).toBe(field());
    expect(field()).toHaveAttribute('id', 'due');
    const container = field().closest('.azio-date-picker');
    expect(container).toHaveClass('mine');
    expect(container).toHaveStyle({ maxWidth: '200px' });
  });
});
