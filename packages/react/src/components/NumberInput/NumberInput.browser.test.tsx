import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { Input } from '../Input/index.js';
import { NumberInput } from './NumberInput.js';
import type { NumberInputProps } from './NumberInput.js';

const Price = (props: Partial<NumberInputProps>) => (
  <NumberInput
    aria-label="Price"
    locale="pt-BR"
    currency="BRL"
    style={{ inlineSize: 200 }}
    {...props}
  />
);
const input = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Price' });
const selection = () => [input().selectionStart, input().selectionEnd];

describe('NumberInput in the browser', () => {
  it('arriving with the keyboard selects everything, for typing to replace it', async () => {
    render(<Price defaultValue={1234.5} />);
    await pressTab();
    expect(input()).toHaveValue('1234,50');
    expect(selection()).toEqual([0, 7]);
    await userEvent.keyboard('9');
    expect(input()).toHaveValue('9');
  });

  it('a click puts the caret where it was, and the symbol is part of the field', async () => {
    render(<Price defaultValue={1234.5} />);
    await userEvent.click(input(), { position: { x: 120, y: 19 } });
    await expect.poll(() => input().value).toBe('1234,50');
    expect(selection()).toEqual([7, 7]);
    await userEvent.keyboard('{Backspace}');
    expect(input()).toHaveValue('1234,5');
    act(() => input().blur());
    expect(input()).toHaveValue('1.234,50');

    // Between the 1 and the 2, where there was a separator.
    await userEvent.click(input(), { position: { x: 11, y: 19 } });
    await expect.poll(() => input().value).toBe('1234,50');
    expect(selection()).toEqual([1, 1]);
    act(() => input().blur());

    await userEvent.click(page.getByText('R$'));
    expect(input()).toHaveFocus();
  });

  it('a letter in the middle leaves the caret in place', async () => {
    render(<Price defaultValue={1234.5} />);
    await pressTab();
    input().setSelectionRange(2, 2);
    await userEvent.keyboard('x9');
    expect(input()).toHaveValue('12934,50');
    expect(selection()).toEqual([3, 3]);
  });

  it('without a message of the application, the browser says what is wrong in its language', async () => {
    render(<Price max={100} min={5} />);
    await userEvent.type(input(), '150');
    expect(input().validationMessage).toMatch(/100/);
    await userEvent.fill(input(), '1');
    expect(input().validationMessage).toMatch(/5/);
    await userEvent.fill(input(), '1,2,3');
    expect(input().validationMessage).toMatch(/\w+ \w+/);
    await userEvent.fill(input(), '50');
    expect(input().validationMessage).toBe('');
  });

  it.each(['sm', 'md', 'lg'] as const)('has the height and the border of an Input %s', (size) => {
    render(
      <>
        <Price size={size} currency="EUR" locale="de-DE" />
        <Input size={size} aria-label="Name" />
      </>,
    );
    const box = input().parentElement!;
    const other = screen.getByRole('textbox', { name: 'Name' });
    expect(box.offsetHeight).toBe(other.offsetHeight);
    for (const property of ['borderColor', 'borderRadius', 'backgroundColor', 'fontSize'] as const)
      expect(getComputedStyle(box)[property]).toBe(getComputedStyle(other)[property]);
    // The language puts the symbol after the number.
    expect(screen.getByText('€').offsetLeft).toBeGreaterThan(input().offsetLeft);
  });
});
