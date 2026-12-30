import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Checkbox } from '../Checkbox/index.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Radio, RadioGroup } from '../RadioGroup/index.js';
import { Fieldset, Legend } from './Fieldset.js';
import type { FieldsetProps } from './Fieldset.js';

function Notifications(props: FieldsetProps) {
  return (
    <Fieldset {...props}>
      <Legend>Notifications</Legend>
      <Field orientation="horizontal">
        <Checkbox />
        <Label>Email</Label>
        <FieldDescription>One summary a day.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Checkbox />
        <Label>SMS</Label>
      </Field>
      <FieldDescription>You can change this later.</FieldDescription>
      <FieldError>Choose at least one.</FieldError>
    </Fieldset>
  );
}

describe('Fieldset', () => {
  it('gives the focus to the first control, or to the chosen option of a RadioGroup', () => {
    const ref = createRef<HTMLFieldSetElement>();
    const { unmount } = render(<Notifications ref={ref} />);
    ref.current!.focus();
    expect(screen.getByRole('checkbox', { name: 'Email' })).toHaveFocus();
    unmount();

    render(
      <RadioGroup ref={ref} defaultValue="b">
        <Legend>Plan</Legend>
        <Radio aria-label="a" value="a" />
        <Radio aria-label="b" value="b" />
      </RadioGroup>,
    );
    ref.current!.focus();
    expect(screen.getByRole('radio', { name: 'b' })).toHaveFocus();
  });

  it('names the group by the Legend', () => {
    render(<Notifications />);
    expect(screen.getByRole('group', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('keeps the description of the group apart from the description of each control', () => {
    render(<Notifications invalid />);
    expect(screen.getByRole('group')).toHaveAccessibleDescription(
      'You can change this later. Choose at least one.',
    );
    expect(screen.getByRole('checkbox', { name: 'Email' })).toHaveAccessibleDescription(
      'One summary a day.',
    );
    expect(screen.getByRole('checkbox', { name: 'SMS' })).not.toHaveAttribute('aria-describedby');
  });

  it('only shows the error of the group when invalid', () => {
    render(<Notifications />);
    expect(screen.queryByText('Choose at least one.')).not.toBeInTheDocument();
  });

  it('disabled disables the controls and marks the labels', () => {
    render(<Notifications disabled />);
    for (const checkbox of screen.getAllByRole('checkbox')) expect(checkbox).toBeDisabled();
    expect(screen.getByText('Email')).toHaveAttribute('data-disabled');
  });

  it('loose controls in the group do not inherit its id or description', () => {
    render(
      <Fieldset id="group">
        <Legend>Notifications</Legend>
        <Checkbox aria-label="Email" />
        <FieldDescription>You can change this later.</FieldDescription>
      </Fieldset>,
    );
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('id');
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby');
  });

  it.each([{}, { invalid: true }, { disabled: true }])(
    'has no accessibility violations: %o',
    async (props) => {
      const { container } = render(<Notifications {...props} />);
      expect(await axeViolations(container)).toEqual([]);
    },
  );

  it('a disabled group disables the groups and the fields in it, whatever they say', () => {
    render(
      <Fieldset disabled>
        <Legend>Outer</Legend>
        <Fieldset disabled={false}>
          <Legend>Inner</Legend>
          <Field disabled={false} data-testid="field">
            <Checkbox />
            <Label>Email</Label>
          </Field>
        </Fieldset>
      </Fieldset>,
    );
    expect(screen.getByRole('group', { name: 'Inner' })).toHaveAttribute('data-disabled');
    expect(screen.getByTestId('field')).toHaveAttribute('data-disabled');
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });
});
