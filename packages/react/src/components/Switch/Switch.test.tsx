import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import type { FieldProps } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Switch } from './Switch.js';

function DarkMode(props: FieldProps) {
  return (
    <Field orientation="horizontal" {...props}>
      <Switch />
      <Label>Dark mode</Label>
      <FieldDescription>Applies to all devices.</FieldDescription>
      <FieldError>Could not save.</FieldError>
    </Field>
  );
}

describe('Switch', () => {
  it('is exposed as a switch, with the name and description from the Field', () => {
    render(<DarkMode />);
    const control = screen.getByRole('switch', { name: 'Dark mode' });
    expect(control).not.toBeChecked();
    expect(control).toHaveAccessibleDescription('Applies to all devices.');
  });

  it('toggles by clicking the label and with the Space key', async () => {
    const user = userEvent.setup();
    render(<DarkMode />);
    const control = screen.getByRole('switch');

    await user.click(screen.getByText('Dark mode'));
    expect(control).toBeChecked();

    control.focus();
    await user.keyboard(' ');
    expect(control).not.toBeChecked();
  });

  it('controlled: only changes if checked changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Dark mode" checked={false} onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('invalid: gets aria-invalid and the error from the Field', () => {
    render(<DarkMode invalid />);
    const control = screen.getByRole('switch');
    expect(control).toHaveAttribute('aria-invalid', 'true');
    expect(control).toHaveAccessibleDescription('Applies to all devices. Could not save.');
  });

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup();
    render(<DarkMode disabled />);
    await user.click(screen.getByText('Dark mode'));
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('forwards the ref and merges className', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch aria-label="Dark mode" ref={ref} className="custom" />);
    expect(ref.current).toBe(screen.getByRole('switch'));
    expect(ref.current).toHaveClass('azio-switch', 'custom');
  });

  it.each([{}, { invalid: true }, { disabled: true }])(
    'has no accessibility violations: %o',
    async (props) => {
      const { container } = render(<DarkMode {...props} />);
      expect(await axeViolations(container)).toEqual([]);
    },
  );
});
