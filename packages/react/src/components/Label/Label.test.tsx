import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Label } from './Label.js';

describe('Label', () => {
  it('outside a Field, associates through htmlFor', () => {
    render(
      <>
        <Label htmlFor="name">Name</Label>
        <input id="name" />
      </>,
    );
    expect(screen.getByLabelText('Name')).toHaveAttribute('id', 'name');
  });

  it('outside a Field, does not show the required indicator', () => {
    render(<Label htmlFor="name">Name</Label>);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });

  it('merges className and forwards props', () => {
    render(
      <Label htmlFor="name" className="custom" data-testid="label">
        Name
      </Label>,
    );
    expect(screen.getByTestId('label')).toHaveClass('azio-label', 'custom');
  });
});
