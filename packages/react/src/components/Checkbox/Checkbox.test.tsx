import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Checkbox } from './Checkbox.js';

describe('Checkbox', () => {
  it('toggles by clicking the label and with the Space key', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field orientation="horizontal">
        <Checkbox onChange={onChange} />
        <Label>I accept the terms</Label>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'I accept the terms' });

    await user.click(screen.getByText('I accept the terms'));
    expect(checkbox).toBeChecked();

    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('gets required, invalid and the error from the Field', () => {
    render(
      <Field orientation="horizontal" invalid required>
        <Checkbox />
        <Label>I accept the terms</Label>
        <FieldError>Accept to continue.</FieldError>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'I accept the terms' });
    expect(checkbox).toBeRequired();
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Accept to continue.');
  });

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Option" disabled />);
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('"select all": the mixed state follows the selection', async () => {
    const user = userEvent.setup();

    function SelectAll() {
      const [selected, setSelected] = useState({ a: true, b: false });
      const count = Object.values(selected).filter(Boolean).length;
      return (
        <>
          <Checkbox
            aria-label="All"
            checked={count === 2}
            indeterminate={count === 1}
            onChange={(e) => setSelected({ a: e.target.checked, b: e.target.checked })}
          />
          <Checkbox
            aria-label="A"
            checked={selected.a}
            onChange={(e) => setSelected((prev) => ({ ...prev, a: e.target.checked }))}
          />
        </>
      );
    }

    render(<SelectAll />);
    const all = screen.getByRole('checkbox', { name: 'All' });
    expect(all).toBePartiallyChecked();

    await user.click(all);
    expect(all).toBeChecked();
    expect(all).not.toBePartiallyChecked();

    await user.click(screen.getByRole('checkbox', { name: 'A' }));
    expect(all).toBePartiallyChecked();
  });

  it('reapplies the mixed state when the click does not change the prop', async () => {
    const user = userEvent.setup();

    function AlwaysMixed() {
      const [, setClicks] = useState(0);
      return <Checkbox aria-label="Mixed" indeterminate onChange={() => setClicks((n) => n + 1)} />;
    }

    render(<AlwaysMixed />);
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
  });

  it('accepts object and function refs, and merges className', () => {
    const objectRef = createRef<HTMLInputElement>();
    const callbackRef = vi.fn();
    render(
      <>
        <Checkbox aria-label="A" ref={objectRef} className="custom" />
        <Checkbox aria-label="B" ref={callbackRef} />
      </>,
    );
    expect(objectRef.current).toBe(screen.getByRole('checkbox', { name: 'A' }));
    expect(objectRef.current).toHaveClass('azio-checkbox', 'custom');
    expect(callbackRef).toHaveBeenCalledWith(screen.getByRole('checkbox', { name: 'B' }));
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Field orientation="horizontal" invalid required>
        <Checkbox indeterminate />
        <Label>I accept the terms</Label>
        <FieldError>Accept to continue.</FieldError>
      </Field>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
