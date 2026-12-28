import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Input } from './Input.js';

describe('Input', () => {
  it('renders a text field with type="text" and size md by default', () => {
    render(<Input aria-label="Name" />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('data-size', 'md');
  });

  it('accepts typing and fires onChange (uncontrolled)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="Name" onChange={onChange} />);

    await user.type(screen.getByRole('textbox'), 'Ana');

    expect(screen.getByRole('textbox')).toHaveValue('Ana');
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('works controlled', () => {
    render(<Input aria-label="Name" value="Fixed" onChange={() => {}} />);
    expect(screen.getByRole('textbox')).toHaveValue('Fixed');
  });

  it('invalid outside a Field sets aria-invalid', () => {
    render(<Input aria-label="Name" invalid />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('does not output aria-invalid="false"', () => {
    render(<Input aria-label="Name" invalid={false} />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('respects aria-invalid passed directly', () => {
    render(<Input aria-label="Name" aria-invalid="grammar" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'grammar');
  });

  it('does not get focus or typing when disabled', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Name" disabled />);
    const input = screen.getByRole('textbox');

    await user.type(input, 'Ana');

    expect(input).toBeDisabled();
    expect(input).toHaveValue('');
  });

  it('forwards the ref and merges className', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="Name" ref={ref} className="custom" />);
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveClass('azio-input', 'custom');
  });

  it('has no accessibility violations with an accessible name', async () => {
    const { container } = render(<Input aria-label="Name" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('without an accessible name, axe reports it: an Input on its own needs a label', async () => {
    const { container } = render(<Input />);
    const violations = await axeViolations(container);
    expect(violations.map((violation) => violation.id)).toContain('label');
  });
});
