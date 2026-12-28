import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldError } from '../Field/Field.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { InputGroup } from './InputGroup.js';

describe('InputGroup', () => {
  it('keeps the input connected to its Field', async () => {
    const { container } = render(
      <Field invalid required>
        <Label>Password</Label>
        <InputGroup className="mine" data-testid="group">
          <svg aria-hidden="true" />
          <Input type="password" />
          <IconButton label="Show password" />
        </InputGroup>
        <FieldError>Too short</FieldError>
      </Field>,
    );
    const input = screen.getByLabelText(/^Password/);
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('Too short');
    expect(screen.getByTestId('group')).toHaveClass('azio-input-group', 'mine');
    expect(await axeViolations(container)).toEqual([]);
  });
});
