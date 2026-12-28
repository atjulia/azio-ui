import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { FilterChip } from './FilterChip.js';

describe('FilterChip', () => {
  it('turns on and off with the mouse and the keyboard', async () => {
    const onPressedChange = vi.fn();
    render(<FilterChip onPressedChange={onPressedChange}>Overdue</FilterChip>);
    const chip = screen.getByRole('button', { name: 'Overdue', pressed: false });
    await userEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard(' ');
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(onPressedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('controlled, follows the prop', async () => {
    const onPressedChange = vi.fn();
    render(
      <FilterChip pressed onPressedChange={onPressedChange}>
        Mine
      </FilterChip>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onPressedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('reads the count after the text, even at zero', () => {
    render(<FilterChip count={0}>Overdue</FilterChip>);
    expect(screen.getByRole('button', { name: 'Overdue 0' })).toBeInTheDocument();
  });

  it('disabled does not change', async () => {
    render(<FilterChip disabled>Overdue</FilterChip>);
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('forwards ref, className and attributes; preventDefault keeps the state', async () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <FilterChip ref={ref} className="mine" title="x" onClick={(event) => event.preventDefault()}>
        A
      </FilterChip>,
    );
    expect(ref.current).toHaveClass('azio-filter-chip', 'mine');
    expect(ref.current).toHaveAttribute('title', 'x');
    await userEvent.click(ref.current!);
    expect(ref.current).toHaveAttribute('aria-pressed', 'false');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div role="group" aria-label="Filters">
        <FilterChip defaultPressed count={2}>
          Overdue
        </FilterChip>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
