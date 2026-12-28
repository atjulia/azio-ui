import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Button } from './Button.js';

describe('loading Button, in the browser', () => {
  it('keeps its size', () => {
    const { rerender } = render(<Button>Save changes</Button>);
    const button = screen.getByRole('button');
    const before = button.getBoundingClientRect();

    rerender(<Button loading>Save changes</Button>);
    const after = button.getBoundingClientRect();
    expect([after.width, after.height]).toEqual([before.width, before.height]);
  });

  it('prevents resubmitting, including with Enter in a field', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const form = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <input aria-label="Name" />
        <Button type="submit" loading={loading}>
          Send
        </Button>
      </form>
    );
    const { rerender } = render(form(false));
    screen.getByLabelText('Name').focus();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(form(true));
    await userEvent.keyboard('{Enter}');
    screen.getByRole('button').click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
