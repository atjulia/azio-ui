import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { ProgressBar } from './ProgressBar.js';

const fills = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.azio-progress-bar__fill'));

describe('ProgressBar', () => {
  it('has a name, a value and the value in words', () => {
    const { container } = render(
      <ProgressBar label="Storage" value={3} max={10} valueText="3 of 10 GB" />,
    );
    const bar = screen.getByRole('progressbar', { name: 'Storage' });
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuemax', '10');
    expect(bar).toHaveAttribute('aria-valuetext', '3 of 10 GB');
    expect(screen.getByText('3 of 10 GB')).toBeInTheDocument();
    expect(fills(container)[0]).toHaveStyle({ inlineSize: '30%' });
  });

  it('with parts, adds them up', () => {
    const { container } = render(
      <ProgressBar
        label="Project"
        valueText="5 of 8 tasks"
        parts={[
          { total: 4, done: 4, color: 'green' },
          { total: 4, done: 1 },
        ]}
      />,
    );
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '5');
    expect(bar).toHaveAttribute('aria-valuemax', '8');
    expect(fills(container).map((fill) => fill.style.inlineSize)).toEqual(['100%', '25%']);
  });

  it.each([
    [-5, 10, '0%'],
    [50, 10, '100%'],
    [0, 0, '0%'],
  ])('%s of %s stays inside the bar', (value, max, size) => {
    const { container } = render(<ProgressBar label="A" valueText="x" value={value} max={max} />);
    expect(fills(container)[0]!.style.inlineSize).toBe(size);
  });

  it('labelHidden keeps the name and the visible value', () => {
    render(<ProgressBar labelHidden label="Storage" value={3} valueText="3%" />);
    expect(screen.getByRole('progressbar', { name: 'Storage' })).toBeInTheDocument();
    expect(screen.getByText('Storage')).toHaveClass('azio-visually-hidden');
    expect(screen.getByText('3%')).not.toHaveClass('azio-visually-hidden');
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ProgressBar
        ref={ref}
        className="mine"
        id="p"
        label="A"
        value={1}
        valueText="1%"
        color="pink"
      />,
    );
    expect(ref.current).toHaveClass('azio-progress-bar', 'mine');
    expect(ref.current).toHaveAttribute('id', 'p');
    expect(ref.current).toHaveAttribute('data-color', 'pink');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<ProgressBar label="A" value={40} valueText="40%" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each([
    ['a value that is not a number', { value: NaN, max: 10 }, '0', '10'],
    ['a value below zero', { value: -3, max: 10 }, '0', '10'],
    ['a value above the maximum', { value: 30, max: 10 }, '10', '10'],
    ['nothing to do', { value: 0, max: 0 }, '0', '0'],
  ])('with %s, still says a value that makes sense', (_, props, now, max) => {
    const { container } = render(<ProgressBar label="A" valueText="x" {...props} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', now);
    expect(bar).toHaveAttribute('aria-valuemax', max);
    for (const { style } of fills(container)) expect(style.inlineSize).toMatch(/^(0|100)%$/);
  });
});
