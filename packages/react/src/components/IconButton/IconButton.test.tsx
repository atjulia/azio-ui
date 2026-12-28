import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { IconButton } from './IconButton.js';

describe('IconButton', () => {
  it('is named by `label` and works from the keyboard', async () => {
    const onClick = vi.fn();
    const { container } = render(
      <IconButton label="Close" onClick={onClick}>
        <svg aria-hidden="true" />
      </IconButton>,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('is `ghost` by default and passes everything else to Button', () => {
    render(<IconButton label="Close" size="sm" className="mine" loading />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toHaveAttribute('data-size', 'sm');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveClass('azio-button', 'azio-icon-button', 'mine');
  });
});
