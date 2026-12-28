import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Textarea } from './Textarea.js';

const height = () => screen.getByRole('textbox').getBoundingClientRect().height;

describe('Textarea in the browser', () => {
  it('starts at `rows`', () => {
    const { rerender } = render(<Textarea aria-label="Notes" rows={2} />);
    const two = height();
    rerender(<Textarea aria-label="Notes" rows={4} />);
    const line = parseFloat(getComputedStyle(screen.getByRole('textbox')).lineHeight);
    expect(height() - two).toBeCloseTo(2 * line, 0);
  });

  it.runIf(CSS.supports('field-sizing', 'content'))('grows with the text', async () => {
    render(<Textarea aria-label="Notes" rows={2} />);
    const before = height();
    await userEvent.type(screen.getByRole('textbox'), 'a{Enter}b{Enter}c{Enter}d');
    expect(height()).toBeGreaterThan(before);
  });
});
