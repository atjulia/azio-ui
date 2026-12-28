import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Legend } from '../Fieldset/index.js';
import { Label } from '../Label/index.js';
import { Radio, RadioGroup } from './RadioGroup.js';
import type { RadioGroupProps } from './RadioGroup.js';

function Plans(props: RadioGroupProps) {
  return (
    <RadioGroup {...props}>
      <Legend>Plan</Legend>
      <Field orientation="horizontal">
        <Radio value="monthly" />
        <Label>Monthly</Label>
      </Field>
      <Field orientation="horizontal">
        <Radio value="yearly" />
        <Label>Yearly</Label>
        <FieldDescription>Two months free.</FieldDescription>
      </Field>
      <FieldError>Choose a plan.</FieldError>
    </RadioGroup>
  );
}

const radio = (name: string) => screen.getByRole('radio', { name });

describe('RadioGroup', () => {
  it('is a radiogroup named by the Legend, without the "*" in the name', () => {
    render(<Plans required />);
    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(radio('Monthly')).toBeRequired();
  });

  it('uncontrolled: starts from defaultValue and reports the change', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans defaultValue="monthly" onValueChange={onValueChange} />);
    expect(radio('Monthly')).toBeChecked();

    await user.click(screen.getByText('Yearly'));

    expect(radio('Yearly')).toBeChecked();
    expect(radio('Monthly')).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('yearly');
  });

  it('controlled: the selection only changes if the value changes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans value="monthly" onValueChange={onValueChange} />);
    await user.click(radio('Yearly'));
    expect(onValueChange).toHaveBeenCalledWith('yearly');
    expect(radio('Monthly')).toBeChecked();
  });

  it('controlled: null means no option selected', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string | null>(null);
      return <Plans value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    expect(radio('Monthly')).not.toBeChecked();
    expect(radio('Yearly')).not.toBeChecked();
    await user.click(radio('Yearly'));
    expect(radio('Yearly')).toBeChecked();
  });

  it('keyboard: Tab enters at the checked option and the arrows change the selection', async () => {
    const user = userEvent.setup();
    render(<Plans defaultValue="monthly" />);
    await user.tab();
    expect(radio('Monthly')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(radio('Yearly')).toHaveFocus();
    expect(radio('Yearly')).toBeChecked();
  });

  it('two groups without a name do not interfere with each other', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Plans defaultValue="monthly" />
        <Plans />
      </>,
    );
    await user.click(screen.getAllByRole('radio', { name: 'Yearly' })[1]!);
    expect(screen.getAllByRole('radio', { name: 'Monthly' })[0]).toBeChecked();
  });

  it('takes part in the form submit and reset', async () => {
    const user = userEvent.setup();
    render(
      <form data-testid="form">
        <Plans name="plan" defaultValue="monthly" />
      </form>,
    );
    const form = screen.getByTestId<HTMLFormElement>('form');
    await user.click(radio('Yearly'));
    expect(new FormData(form).get('plan')).toBe('yearly');
    form.reset();
    expect(new FormData(form).get('plan')).toBe('monthly');
  });

  it('invalid: the group gets aria-invalid and the error; the radios do not', () => {
    render(<Plans invalid />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Choose a plan.');
    expect(radio('Monthly')).not.toHaveAttribute('aria-invalid');
    expect(radio('Yearly')).toHaveAccessibleDescription('Two months free.');
  });

  it('disabled disables all the options', () => {
    render(<Plans disabled />);
    expect(radio('Monthly')).toBeDisabled();
    expect(radio('Yearly')).toBeDisabled();
  });

  it('Radio outside a RadioGroup fails with a clear message', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Radio value="a" />)).toThrow(/inside a RadioGroup/);
    consoleError.mockRestore();
  });

  it.each([{}, { invalid: true, required: true }, { disabled: true }])(
    'has no accessibility violations: %o',
    async (props) => {
      const { container } = render(<Plans {...props} />);
      expect(await axeViolations(container)).toEqual([]);
    },
  );
});
