import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { CheckCircle } from './CheckCircle.js';

describe('CheckCircle', () => {
  it('starts open, and completes with the mouse and the keyboard', async () => {
    const onChange = vi.fn();
    render(<CheckCircle label="Complete Contract" onChange={onChange} />);
    const circle = screen.getByRole('checkbox', { name: 'Complete Contract' });
    expect(circle).not.toBeChecked();
    await userEvent.click(circle);
    expect(circle).toBeChecked();
    await userEvent.keyboard(' ');
    expect(circle).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('blocked, takes the focus but does not change', async () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(<CheckCircle label="Complete" blocked onChange={onChange} onClick={onClick} />);
    const circle = screen.getByRole('checkbox');
    await userEvent.tab();
    expect(circle).toHaveFocus();
    await userEvent.keyboard(' ');
    await userEvent.click(circle);
    expect(circle).not.toBeChecked();
    expect(circle).toHaveAttribute('aria-disabled', 'true');
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLInputElement>();
    render(<CheckCircle ref={ref} className="mine" name="task" label="A" />);
    expect(ref.current).toHaveClass('azio-check-circle', 'mine');
    expect(ref.current).toHaveAttribute('name', 'task');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<CheckCircle label="Complete" blocked />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
