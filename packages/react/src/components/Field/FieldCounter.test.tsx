import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Label } from '../Label/index.js';
import { Textarea } from '../Textarea/index.js';
import type { TextareaProps } from '../Textarea/index.js';
import { Field, FieldDescription, FieldError } from './Field.js';
import { FieldCounter } from './FieldCounter.js';

const message = (left: number) => (left < 0 ? `${-left} too many` : `${left} left`);

function Message({
  max = 10,
  hasError = true,
  ...props
}: TextareaProps & { max?: number; hasError?: boolean }) {
  return (
    <form>
      <Field>
        <Label>Message</Label>
        <Textarea {...props} />
        <FieldDescription>Be brief.</FieldDescription>
        <FieldCounter max={max} message={message} className="mine" id="counter" />
        {hasError && <FieldError when="invalid">Use up to 10 characters.</FieldError>}
      </Field>
    </form>
  );
}

const field = () => screen.getByRole<HTMLTextAreaElement>('textbox');
const counter = () => document.querySelector('.azio-field-counter')!;
const visible = () => counter().querySelector('[aria-hidden]')!.textContent;
/** `user-event` waits for real timers. */
const write = (value: string) => {
  act(() => field().focus());
  fireEvent.change(field(), { target: { value } });
};
const pause = () => act(() => vi.advanceTimersByTime(1000));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('FieldCounter', () => {
  it('counts from the start, and is read along with the field', async () => {
    const { container } = render(<Message defaultValue="abc" />);
    expect(visible()).toBe('3/10');
    expect(field()).toHaveAccessibleDescription('Be brief. 7 left');
    write('abcde');
    expect(visible()).toBe('5/10');
    expect(counter()).toHaveClass('azio-field-counter', 'mine');
    vi.useRealTimers();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('is announced only near the limit, after a pause', () => {
    render(<Message />);
    const status = screen.getByRole('status');
    write('abcdef');
    pause();
    expect(status).toBeEmptyDOMElement();
    write('abcdefgh');
    expect(status).toBeEmptyDOMElement();
    pause();
    expect(status).toHaveTextContent('2 left');
    write('abc');
    pause();
    expect(status).toBeEmptyDOMElement();
  });

  it('is not announced for a text that is already there', () => {
    render(<Message defaultValue="abcdefghi" />);
    pause();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('lets the text go beyond the limit, and refuses it until it fits', () => {
    render(<Message />);
    write('abcdefghijkl');
    expect(visible()).toBe('12/10');
    expect(counter()).toHaveAttribute('data-over');
    expect(field()).not.toHaveAttribute('aria-invalid', 'true');
    expect(field().form!.matches(':invalid')).toBe(true);
    act(() => field().blur());
    expect(field()).toHaveAccessibleDescription('Be brief. 2 too many Use up to 10 characters.');
    write('abcdefghijk');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    write('abcdefghij');
    expect(field()).not.toHaveAttribute('aria-invalid', 'true');
    expect(field().validity.valid).toBe(true);
  });

  it('without a FieldError, the browser says it with the same words', () => {
    render(<Message hasError={false} />);
    write('abcdefghijkl');
    expect(field().validationMessage).toBe('2 too many');
    write('abcdefghijklm');
    expect(field().validationMessage).toBe('3 too many');
  });

  it('follows the application, the reset of the form and a new limit', () => {
    const { rerender } = render(<Message value="abc" onChange={() => {}} />);
    rerender(<Message value="abcdefghijk" onChange={() => {}} />);
    expect(visible()).toBe('11/10');
    rerender(<Message value="abcdefghijk" onChange={() => {}} max={20} />);
    expect(visible()).toBe('11/20');
    expect(field().validity.valid).toBe(true);
  });

  it('goes back to the start when the form is reset', () => {
    render(<Message defaultValue="abc" />);
    write('abcdefghijklm');
    act(() => field().form!.reset());
    act(() => vi.advanceTimersByTime(0));
    expect(visible()).toBe('3/10');
    expect(field().validity.valid).toBe(true);
  });

  it('has to be inside a Field', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<FieldCounter max={10} message={message} />)).toThrow('inside a Field');
    vi.restoreAllMocks();
  });
});
