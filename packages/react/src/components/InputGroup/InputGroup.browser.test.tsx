import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { IconButton } from '../IconButton/IconButton.js';
import { Input } from '../Input/Input.js';
import type { InputSize } from '../Input/Input.js';
import { InputGroup } from './InputGroup.js';

const box = (element: Element) => element.getBoundingClientRect();

describe('InputGroup in the browser', () => {
  it.each<InputSize>(['sm', 'md', 'lg'])('at %s, nothing covers the text', (size) => {
    const { container } = render(
      <InputGroup>
        <svg width="16" height="16" aria-hidden="true" />
        <Input size={size} aria-label="Search" />
        <IconButton size="sm" label="Clear" />
      </InputGroup>,
    );
    const input = screen.getByRole('textbox');
    const { paddingLeft, paddingRight } = getComputedStyle(input);
    const [field, icon, button] = [
      box(input),
      box(container.querySelector('svg')!),
      box(screen.getByRole('button')),
    ];
    expect(field.left + parseFloat(paddingLeft)).toBeGreaterThan(icon.right);
    expect(field.right - parseFloat(paddingRight)).toBeLessThanOrEqual(button.left);
    expect(button.top).toBeGreaterThan(field.top);
    expect(button.bottom).toBeLessThan(field.bottom);
    expect(field.width).toBeCloseTo(box(container).width, 0);
  });

  it('focuses the input on a click over the icon, and the button still works', async () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <svg width="16" height="16" aria-hidden="true" />
        <Input aria-label="Search" />
        <IconButton size="sm" label="Clear" onClick={onClick} />
      </InputGroup>,
    );
    await userEvent.click(screen.getByRole('textbox'), { position: { x: 18, y: 20 } });
    expect(screen.getByRole('textbox')).toHaveFocus();
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
