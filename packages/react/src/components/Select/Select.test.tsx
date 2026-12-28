import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Select } from './Select.js';

const options = (
  <>
    <option value="sc">Santa Catarina</option>
    <option value="sp">São Paulo</option>
  </>
);
const select = () => screen.getByRole<HTMLSelectElement>('combobox');

describe('Select', () => {
  it('chooses an option and fires onChange (uncontrolled)', async () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="State" defaultValue="sc" onChange={onChange}>
        {options}
      </Select>,
    );
    expect(select()).toHaveDisplayValue('Santa Catarina');
    await userEvent.selectOptions(select(), 'São Paulo');
    expect(select()).toHaveValue('sp');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('works controlled', async () => {
    render(
      <Select aria-label="State" value="sc" onChange={() => {}}>
        {options}
      </Select>,
    );
    await userEvent.selectOptions(select(), 'sp');
    expect(select()).toHaveValue('sc');
  });

  it('gets the label, the description and the states from the Field', async () => {
    const { container } = render(
      <Field invalid required>
        <Label>State</Label>
        <Select placeholder="Select one">{options}</Select>
        <FieldDescription>Of the company.</FieldDescription>
        <FieldError>Choose the state.</FieldError>
      </Field>,
    );
    expect(screen.getByRole('combobox', { name: 'State' })).toBe(select());
    expect(select()).toHaveAccessibleDescription('Of the company. Choose the state.');
    expect(select()).toBeRequired();
    expect(select()).toBeInvalid();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('required placeholder starts chosen, does not count as an answer and leaves the list', async () => {
    render(
      <Select aria-label="State" placeholder="Select one" required>
        {options}
      </Select>,
    );
    expect(select()).toHaveDisplayValue('Select one');
    expect(select().validity.valueMissing).toBe(true);
    expect(screen.getByText('Select one')).toHaveAttribute('hidden');
    await userEvent.selectOptions(select(), 'sp');
    expect(select().validity.valid).toBe(true);
  });

  it('optional placeholder stays in the list, to undo the choice', async () => {
    render(
      <Select aria-label="State" placeholder="Select one" defaultValue="sp">
        {options}
      </Select>,
    );
    expect(select()).toHaveValue('sp');
    expect(screen.getByText('Select one')).not.toHaveAttribute('hidden');
    await userEvent.selectOptions(select(), 'Select one');
    expect(select()).toHaveValue('');
  });

  it('submits the value and goes back to the initial one on form reset', async () => {
    render(
      <form>
        <Select aria-label="State" name="state" placeholder="Select one" required>
          {options}
        </Select>
      </form>,
    );
    const form = select().form!;
    await userEvent.selectOptions(select(), 'sp');
    expect(new FormData(form).get('state')).toBe('sp');
    form.reset();
    expect(select()).toHaveDisplayValue('Select one');
  });

  it('forwards the ref to the select and className to the container', () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <Select aria-label="State" ref={ref} className="custom">
        {options}
      </Select>,
    );
    expect(ref.current).toBe(select());
    expect(select().parentElement).toHaveClass('azio-select', 'custom');
  });

  it('without an accessible name, axe reports it', async () => {
    const { container } = render(<Select>{options}</Select>);
    const violations = await axeViolations(container);
    expect(violations.map(({ id }) => id)).toContain('select-name');
  });
});
