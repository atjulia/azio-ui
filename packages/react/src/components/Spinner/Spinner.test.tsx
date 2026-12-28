import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Spinner } from './Spinner.js';

describe('Spinner', () => {
  it('with a label, has an accessible name', () => {
    render(<Spinner label="Loading orders" />);
    expect(screen.getByRole('img', { name: 'Loading orders' })).toBeInTheDocument();
  });

  it('without a label, is decorative', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<SVGSVGElement>();
    render(<Spinner ref={ref} className="custom" data-testid="wait" />);
    expect(ref.current).toBe(screen.getByTestId('wait'));
    expect(ref.current).toHaveClass('azio-spinner', 'custom');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Spinner label="Loading" />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
