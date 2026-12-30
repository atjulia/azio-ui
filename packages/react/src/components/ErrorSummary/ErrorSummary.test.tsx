import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field } from '../Field/Field.js';
import { Legend } from '../Fieldset/Fieldset.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Radio, RadioGroup } from '../RadioGroup/RadioGroup.js';
import { ErrorSummary } from './ErrorSummary.js';
import type { ErrorSummaryProps } from './ErrorSummary.js';

const ERRORS = [
  { fieldId: 'email', message: 'Enter a valid email.' },
  { fieldId: 'plan', message: 'Choose a plan.' },
];

function Form(props: Partial<ErrorSummaryProps>) {
  return (
    <>
      <ErrorSummary title="Fix 2 fields" errors={ERRORS} submitCount={0} {...props} />
      <Field id="email">
        <Label>Email</Label>
        <Input />
      </Field>
      <RadioGroup id="plan">
        <Legend>Plan</Legend>
        <Field orientation="horizontal">
          <Radio value="monthly" disabled />
          <Label>Monthly</Label>
        </Field>
        <Field orientation="horizontal">
          <Radio value="yearly" />
          <Label>Yearly</Label>
        </Field>
      </RadioGroup>
    </>
  );
}

const summary = () => screen.getByRole('group', { name: 'Fix 2 fields' });

describe('ErrorSummary', () => {
  it('renders nothing without errors', () => {
    const { container } = render(<ErrorSummary title="Fix" errors={[]} submitCount={1} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('does not get focus before the first submit', () => {
    render(<Form />);
    expect(document.body).toHaveFocus();
  });

  it('gets focus on every submit with errors, even if they are the same', () => {
    const { rerender } = render(<Form errors={[]} />);
    rerender(<Form submitCount={1} />);
    expect(summary()).toHaveFocus();

    screen.getByLabelText('Email').focus();
    rerender(<Form submitCount={2} />);
    expect(summary()).toHaveFocus();
  });

  it('does not take the focus from the field when the errors change without a submit', () => {
    const { rerender } = render(<Form errors={[]} submitCount={1} />);
    screen.getByLabelText('Email').focus();
    rerender(<Form submitCount={1} />);
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('goes to the field without changing the URL', async () => {
    render(<Form />);
    await userEvent.click(screen.getByRole('link', { name: 'Enter a valid email.' }));
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(location.hash).toBe('');
  });

  it('in a group, goes to the first enabled control', async () => {
    render(<Form />);
    await userEvent.click(screen.getByRole('link', { name: 'Choose a plan.' }));
    expect(screen.getByLabelText('Yearly')).toHaveFocus();
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Form ref={ref} className="custom" data-testid="summary" />);
    expect(ref.current).toBe(screen.getByTestId('summary'));
    expect(ref.current).toHaveClass('azio-error-summary', 'custom');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Form />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('goes to a control without an associated label', async () => {
    render(
      <>
        <ErrorSummary
          title="Fix"
          errors={[{ fieldId: 'search', message: 'Enter a search.' }]}
          submitCount={0}
        />
        <input id="search" aria-label="Search" />
      </>,
    );
    await userEvent.click(screen.getByRole('link'));
    expect(screen.getByLabelText('Search')).toHaveFocus();
  });

  it('if the field does not exist, the link is still a regular link', () => {
    render(
      <ErrorSummary
        title="Fix"
        errors={[{ fieldId: 'missing', message: 'Enter it.' }]}
        submitCount={0}
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '#missing');
    // `fireEvent` returns `false` when something calls `preventDefault`.
    expect(fireEvent.click(link)).toBe(true);
  });

  it('a field may have more than one error', () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const errors = [
      { fieldId: 'email', message: 'Too long.' },
      { fieldId: 'email', message: 'Already in use.' },
    ];
    render(<Form errors={errors} submitCount={1} />);
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Too long.',
      'Already in use.',
    ]);
    expect(onError).not.toHaveBeenCalled();
    onError.mockRestore();
  });
});
