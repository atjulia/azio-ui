import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Field, FieldDescription, FieldError } from './Field.js';
import type { FieldProps } from './Field.js';

function EmailField(props: FieldProps & { description?: boolean; error?: string }) {
  const { description = true, error = 'Enter a valid email.', ...fieldProps } = props;
  return (
    <Field {...fieldProps}>
      <Label>Email</Label>
      <Input type="email" />
      {description && <FieldDescription>Used to recover your password.</FieldDescription>}
      <FieldError>{error}</FieldError>
    </Field>
  );
}

describe('Field', () => {
  it('ties the Label to the control without manual ids', () => {
    render(<EmailField />);
    expect(screen.getByLabelText('Email')).toBe(screen.getByRole('textbox'));
  });

  it('uses the id passed to the Field as the id of the control', () => {
    render(<EmailField id="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'email');
    expect(screen.getByLabelText('Email')).toHaveAttribute('id', 'email');
  });

  it('generates unique ids for different fields', () => {
    render(
      <>
        <EmailField />
        <EmailField />
      </>,
    );
    const [first, second] = screen.getAllByRole('textbox');
    expect(first?.id).toBeTruthy();
    expect(first?.id).not.toBe(second?.id);
  });

  it('ties the description to the control through aria-describedby', () => {
    render(<EmailField />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'Used to recover your password.',
    );
  });

  it('does not reference a missing description in aria-describedby', () => {
    render(<EmailField description={false} />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('updates aria-describedby when the description leaves the tree', () => {
    const { rerender } = render(<EmailField />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby');
    rerender(<EmailField description={false} />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('does not show the FieldError while the field is valid', () => {
    render(<EmailField />);
    expect(screen.queryByText('Enter a valid email.')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('when invalid, sets aria-invalid and includes the error in the accessible description', () => {
    render(<EmailField invalid />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      'Used to recover your password. Enter a valid email.',
    );
  });

  it('required: the control gets required and the "*" stays out of the accessible name', () => {
    render(<EmailField required />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeRequired();
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('disabled: propagates to the control', () => {
    render(<EmailField disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('explicit props on the Input win over the Field', () => {
    render(
      <Field disabled>
        <Label>Name</Label>
        <Input disabled={false} />
      </Field>,
    );
    expect(screen.getByRole('textbox')).toBeEnabled();
  });

  it('merges the aria-describedby of the consumer with the one of the Field', () => {
    render(
      <>
        <p id="extra">External hint.</p>
        <Field>
          <Label>Name</Label>
          <Input aria-describedby="extra" />
          <FieldDescription>As on your ID.</FieldDescription>
        </Field>
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'External hint. As on your ID.',
    );
  });

  it('validation flow: the error appears and disappears with the state', async () => {
    const user = userEvent.setup();

    function Form() {
      const [value, setValue] = useState('');
      const invalid = value.length > 0 && !value.includes('@');
      return (
        <Field invalid={invalid}>
          <Label>Email</Label>
          <Input value={value} onChange={(event) => setValue(event.target.value)} />
          <FieldError>Enter a valid email.</FieldError>
        </Field>
      );
    }

    render(<Form />);
    const input = screen.getByRole('textbox');

    await user.type(input, 'ana');
    expect(input).toHaveAccessibleDescription('Enter a valid email.');

    await user.type(input, '@example.com');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it.each([
    ['valid', {}],
    ['invalid', { invalid: true }],
    ['required', { required: true }],
    ['disabled', { disabled: true }],
  ])('%s field has no accessibility violations', async (_, props) => {
    const { container } = render(<EmailField {...props} />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('description and error work outside a Field, with their own id', () => {
    render(
      <>
        <input aria-label="Name" aria-describedby="help error" />
        <FieldDescription id="help">As on your ID.</FieldDescription>
        <FieldError id="error">Enter the name.</FieldError>
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'As on your ID. Enter the name.',
    );
  });
});

describe('FieldError with when', () => {
  function Email({ children, ...props }: FieldProps) {
    return (
      <form>
        <Field required {...props}>
          <Label>Email</Label>
          <Input type="email" />
          <FieldError when="missing">Enter your email.</FieldError>
          <FieldError when="invalid">Enter an email such as ana@example.com.</FieldError>
          {children}
        </Field>
      </form>
    );
  }
  const input = () => screen.getByRole<HTMLInputElement>('textbox');
  /** What the browser does on submit. */
  const check = () => act(() => input().form!.checkValidity());

  it('shows only what is wrong, instead of the balloon of the browser', async () => {
    const onInvalid = vi.fn((event: { defaultPrevented: boolean }) => event.defaultPrevented);
    const { container } = render(<Email onInvalid={onInvalid} />);
    expect(input()).not.toHaveAttribute('aria-invalid');
    check();
    expect(onInvalid).toHaveReturnedWith(true);
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).toHaveAccessibleDescription('Enter your email.');
    expect(container.querySelector('.azio-field')).toHaveAttribute('data-invalid');
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.type(input(), 'ana');
    expect(input()).not.toHaveAttribute('aria-invalid');
    await userEvent.tab();
    expect(input()).toHaveAccessibleDescription('Enter an email such as ana@example.com.');
    await userEvent.type(input(), '@example.com');
    expect(input()).not.toHaveAccessibleDescription();
  });

  it('goes together with an error of the application, one message at a time', async () => {
    const taken = <FieldError>Already in use.</FieldError>;
    const { rerender } = render(<Email invalid>{taken}</Email>);
    expect(input()).toHaveAccessibleDescription('Already in use.');
    check();
    expect(input()).toHaveAccessibleDescription('Enter your email.');
    await userEvent.type(input(), 'ana');
    expect(input()).toHaveAccessibleDescription('Already in use.');
    rerender(<Email>{taken}</Email>);
    expect(input()).not.toHaveAttribute('aria-invalid');
  });

  it('is gone when the application fills the field, the form is reset or the message leaves', () => {
    function Controlled({ value }: { value: string }) {
      return (
        <form>
          <Field required>
            <Label>Name</Label>
            <Input value={value} onChange={() => {}} />
            {value !== 'none' && <FieldError when="missing">Enter the name.</FieldError>}
          </Field>
        </form>
      );
    }
    const { rerender } = render(<Controlled value="" />);
    check();
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    rerender(<Controlled value="Ana" />);
    expect(input()).not.toHaveAttribute('aria-invalid');

    rerender(<Controlled value="" />);
    check();
    act(() => input().form!.reset());
    expect(input()).not.toHaveAttribute('aria-invalid');

    check();
    rerender(<Controlled value="none" />);
    expect(input()).not.toHaveAttribute('aria-invalid');
    expect(input()).not.toHaveAttribute('aria-describedby');
  });

  it('a disabled field is not checked', () => {
    const { rerender } = render(<Email />);
    check();
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    rerender(<Email disabled />);
    expect(input()).not.toHaveAttribute('aria-invalid');
    expect(input().form!.checkValidity()).toBe(true);
  });

  it('keeps calling the handlers of the application', async () => {
    const handlers = { onInvalidCapture: vi.fn(), onBlur: vi.fn(), onChange: vi.fn() };
    render(<Email {...handlers} />);
    check();
    await userEvent.type(input(), 'A');
    await userEvent.tab();
    for (const handler of Object.values(handlers)) expect(handler).toHaveBeenCalledOnce();
  });

  it('without it, the browser is in charge, as in any form', () => {
    const onInvalid = vi.fn((event: { defaultPrevented: boolean }) => event.defaultPrevented);
    render(
      <form>
        <EmailField required onInvalid={onInvalid} />
      </form>,
    );
    check();
    expect(onInvalid).toHaveReturnedWith(false);
    expect(input()).not.toHaveAttribute('aria-invalid');
  });
});
