import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { ProgressRing } from './ProgressRing.js';

const fill = (container: HTMLElement) => container.querySelector('.azio-progress-ring__fill');

describe('ProgressRing', () => {
  it('has a name, a value and the value in words', () => {
    const { container } = render(
      <ProgressRing label="Website" value={3} max={5} valueText="60%">
        60%
      </ProgressRing>,
    );
    const ring = screen.getByRole('progressbar', { name: 'Website' });
    expect(ring).toHaveAttribute('aria-valuenow', '3');
    expect(ring).toHaveAttribute('aria-valuetext', '60%');
    expect(fill(container)).toHaveAttribute('stroke-dashoffset', '40');
  });

  it('at zero has no dot, and never goes past the end', () => {
    const { container, rerender } = render(<ProgressRing label="A" value={0} valueText="0%" />);
    expect(fill(container)).toBeNull();
    rerender(<ProgressRing label="A" value={120} valueText="100%" />);
    expect(fill(container)).toHaveAttribute('stroke-dashoffset', '0');
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<ProgressRing ref={ref} className="mine" id="r" label="A" value={1} valueText="1%" />);
    expect(ref.current).toHaveClass('azio-progress-ring', 'mine');
    expect(ref.current).toHaveAttribute('id', 'r');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<ProgressRing label="A" value={40} valueText="40%" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each([
    ['not a number', NaN, '0'],
    ['below zero', -3, '0'],
    ['above the maximum', 130, '100'],
  ])('with a value that is %s, still says one that makes sense', (_, value, now) => {
    render(<ProgressRing label="A" value={value} valueText="x" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', now);
  });
});
