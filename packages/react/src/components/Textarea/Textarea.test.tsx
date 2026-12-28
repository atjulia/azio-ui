import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Textarea } from './Textarea.js';

describe('Textarea', () => {
  it('accepts several lines and uses rows=3 by default', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Message" />);
    const textarea = screen.getByRole('textbox', { name: 'Message' });
    await user.type(textarea, 'line 1{Enter}line 2');
    expect(textarea).toHaveValue('line 1\nline 2');
    expect(textarea).toHaveAttribute('rows', '3');
  });

  it('gets the same connections from the Field as the Input', () => {
    render(
      <Field invalid required>
        <Label>Message</Label>
        <Textarea />
        <FieldDescription>Up to 500 characters.</FieldDescription>
        <FieldError>Write a message.</FieldError>
      </Field>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Message' });
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAccessibleDescription('Up to 500 characters. Write a message.');
  });

  it('does not get focus when disabled', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Message" disabled />);
    await user.tab();
    expect(screen.getByRole('textbox')).not.toHaveFocus();
  });

  it('forwards the ref, merges className and has no accessibility violations', async () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { container } = render(<Textarea aria-label="Message" ref={ref} className="custom" />);
    expect(ref.current).toHaveClass('azio-textarea', 'custom');
    expect(await axeViolations(container)).toEqual([]);
  });
});
