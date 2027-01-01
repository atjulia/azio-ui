import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { NumberInput } from './NumberInput.js';
import type { NumberInputProps } from './NumberInput.js';

const Price = (props: Partial<NumberInputProps>) => (
  <NumberInput aria-label="Price" locale="pt-BR" currency="BRL" {...props} />
);
const input = () => screen.getByRole<HTMLInputElement>('textbox');
const sent = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="hidden"]')!.value;

describe('NumberInput', () => {
  it('shows the number in the language, and plain while it is edited', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Price name="price" defaultValue={1234.5} onValueChange={onValueChange} />,
    );
    expect(input()).toHaveValue('1.234,50');
    expect(sent(container)).toBe('1234.5');
    await userEvent.tab();
    expect(input()).toHaveValue('1234,50');
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.clear(input());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(sent(container)).toBe('');
    await userEvent.type(input(), '9876,5');
    expect(onValueChange).toHaveBeenLastCalledWith(9876.5);
    await userEvent.tab();
    expect(input()).toHaveValue('9.876,50');
    expect(sent(container)).toBe('9876.5');
  });

  it('hydrates when the server writes the symbol in another way', async () => {
    const onRecoverableError = vi.fn();
    const input = <NumberInput aria-label="Price" locale="ja-JP" currency="JPY" />;
    const container = document.createElement('div');
    document.body.append(container);
    // The yen of Node and the one of Safari.
    container.innerHTML = renderToString(input).replace('\uffe5', '\u00a5');
    const root = await act(() => hydrateRoot(container, input, { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    await act(() => root.unmount());
    container.remove();
  });

  it('is a named field, with the symbol in its description', async () => {
    const { container } = render(
      <Field>
        <Label>Price</Label>
        <NumberInput locale="en-US" currency="USD" />
        <FieldDescription>Without taxes.</FieldDescription>
      </Field>,
    );
    expect(input()).toHaveAccessibleName('Price');
    expect(input()).toHaveAccessibleDescription(/^US dollars Without taxes\.$/i);
    expect(container).toHaveTextContent('$');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('only takes what a number can have, also when pasting', async () => {
    render(<Price />);
    await userEvent.type(input(), '1a2-,b5');
    expect(input()).toHaveValue('12,5');
    await userEvent.clear(input());
    await userEvent.paste('R$ 1.234,56');
    expect(input()).toHaveValue('1.234,56');
    await userEvent.tab();
    expect(input()).toHaveValue('1.234,56');
  });

  it.each([
    [{ min: -10 }, undefined],
    [{}, 'decimal'],
    [{ currency: undefined }, 'numeric'],
    [{ currency: 'JPY' }, 'numeric'],
  ] as [Partial<NumberInputProps>, string | undefined][])(
    'with %j, the keyboard of the phone is %s',
    (props, inputMode) => {
      render(<Price {...(props as NumberInputProps)} />);
      expect(input().getAttribute('inputmode') ?? undefined).toBe(inputMode);
    },
  );

  it('takes a negative number only when `min` allows it', async () => {
    const onValueChange = vi.fn();
    render(<Price min={-100} onValueChange={onValueChange} />);
    await userEvent.type(input(), '-');
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.type(input(), '50');
    expect(onValueChange).toHaveBeenLastCalledWith(-50);
    await userEvent.tab();
    expect(input()).toHaveValue('-50,00');
  });

  it('leaves the sign out when there is no negative number', async () => {
    const onValueChange = vi.fn();
    render(<Price onValueChange={onValueChange} />);
    await userEvent.type(input(), '-5');
    expect(input()).toHaveValue('5');
    expect(onValueChange).toHaveBeenLastCalledWith(5);
  });

  it('refuses what is not a number, and keeps what was typed', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Field>
        <Label>Price</Label>
        <NumberInput
          name="price"
          locale="pt-BR"
          currency="BRL"
          max={100}
          onValueChange={onValueChange}
        />
        <FieldError when="invalid">Enter up to 100.</FieldError>
      </Field>,
    );
    await userEvent.type(input(), '1,2,3');
    expect(input()).not.toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab();
    expect(input()).toHaveValue('1,2,3');
    expect(input()).toHaveAccessibleDescription(/Enter up to 100\.$/);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(sent(container)).toBe('1,2,3');

    // A number, but too much: the application receives it, and the form is still refused.
    await userEvent.clear(input());
    await userEvent.type(input(), '150');
    expect(onValueChange).toHaveBeenLastCalledWith(150);
    await userEvent.tab();
    expect(input()).toHaveValue('150,00');
    expect(input()).toHaveAttribute('aria-invalid', 'true');

    await userEvent.type(input(), '{Backspace}'.repeat(6) + '50');
    expect(input()).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('follows the application, without touching what is being typed', async () => {
    function Example({ max = Infinity }: { max?: number }) {
      const [value, setValue] = useState<number | null>(1);
      return (
        <>
          <Price
            value={value}
            onValueChange={(next) => setValue(next === null ? null : Math.min(next, max))}
          />
          <button onClick={() => setValue(5000)}>Set</button>
        </>
      );
    }
    const { rerender } = render(<Example />);
    await userEvent.clear(input());
    await userEvent.type(input(), '10,');
    expect(input()).toHaveValue('10,');
    await userEvent.type(input(), '5');
    expect(input()).toHaveValue('10,5');
    await userEvent.click(screen.getByRole('button'));
    expect(input()).toHaveValue('5.000,00');

    rerender(<Example max={20} />);
    await userEvent.clear(input());
    await userEvent.type(input(), '25');
    await userEvent.tab();
    expect(input()).toHaveValue('20,00');
  });

  it('goes back to the start when the form is reset', async () => {
    const { container } = render(
      <form>
        <Price name="price" defaultValue={10} />
      </form>,
    );
    await userEvent.clear(input());
    await userEvent.type(input(), '1,2,3');
    act(() => container.querySelector('form')!.reset());
    expect(input()).toHaveValue('10,00');
    expect(sent(container)).toBe('10');
  });

  it('stays as it is when read-only, and a value that is not a number is no value', async () => {
    const { rerender } = render(<Price readOnly value={1234} />);
    await userEvent.tab();
    expect(input()).toHaveValue('1.234,00');
    rerender(<Price value={NaN} />);
    expect(input()).toHaveValue('');
  });

  it('changes with the language', () => {
    const { rerender } = render(<Price defaultValue={1234.5} />);
    rerender(<Price defaultValue={1234.5} locale="en-US" />);
    expect(input()).toHaveValue('1,234.50');
  });

  it('className and style go to the container, and the rest to the input', () => {
    const ref = createRef<HTMLInputElement>();
    const handlers = { onFocus: vi.fn(), onBlur: vi.fn() };
    const { container } = render(
      <Price ref={ref} className="mine" style={{ inlineSize: 90 }} id="price" {...handlers} />,
    );
    expect(container.firstChild).toHaveClass('azio-number-input', 'mine');
    expect(container.firstChild).toHaveStyle({ inlineSize: '90px' });
    expect(ref.current).toBe(input());
    expect(input()).toHaveAttribute('id', 'price');
    fireEvent.focus(input());
    fireEvent.blur(input());
    expect(handlers.onFocus).toHaveBeenCalledOnce();
    expect(handlers.onBlur).toHaveBeenCalledOnce();
  });
});
