import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Badge } from './Badge.js';

describe('Badge', () => {
  it('is neutral by default', () => {
    render(<Badge>Draft</Badge>);
    expect(screen.getByText('Draft')).toHaveAttribute('data-variant', 'neutral');
  });

  it('forwards variant, ref, className and attributes', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} variant="danger" className="custom" title="Was due yesterday">
        Overdue
      </Badge>,
    );
    expect(ref.current).toBe(screen.getByText('Overdue'));
    expect(ref.current).toHaveClass('azio-badge', 'custom');
    expect(ref.current).toHaveAttribute('data-variant', 'danger');
    expect(ref.current).toHaveAttribute('title', 'Was due yesterday');
  });

  it('color replaces the status', () => {
    render(<Badge color="teal">Marketing</Badge>);
    expect(screen.getByText('Marketing')).toHaveAttribute('data-color', 'teal');
    expect(screen.getByText('Marketing')).not.toHaveAttribute('data-variant');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Badge variant="success">Paid</Badge>);
    expect(await axeViolations(container)).toEqual([]);
  });
});
