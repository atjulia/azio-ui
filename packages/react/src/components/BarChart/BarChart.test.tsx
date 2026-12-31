import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { BarChart } from './BarChart.js';
import type { BarChartProps } from './BarChart.js';

const data = [
  { label: 'Mon', value: 6, valueText: '6h' },
  { label: 'Tue', value: 3, valueText: '3h' },
  { label: 'Wed', value: 0, valueText: '0h' },
];
const Example = (props: Partial<BarChartProps>) => (
  <BarChart label="Sleep" data={data} {...props} />
);
const heights = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll('.azio-bar-chart__track'),
    (track) => track.querySelector<HTMLElement>('.azio-bar-chart__fill')?.style.blockSize,
  );

describe('BarChart', () => {
  it('has a name, and each value goes with its label', async () => {
    const { container } = render(<Example />);
    expect(screen.getByRole('figure', { name: 'Sleep' })).toBeInTheDocument();
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual([
      'Mon',
      'Tue',
      'Wed',
    ]);
    expect(screen.getAllByRole('definition').map((value) => value.textContent)).toEqual([
      // The name is only for the eyes: the term already says it.
      'Mon: 6h',
      'Tue: 3h',
      'Wed: 0h',
    ]);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('measures the bars by `max`, or by the largest value when it goes past it, and zero has none', () => {
    const { container, rerender } = render(<Example />);
    expect(heights(container)).toEqual(['100%', '50%', undefined]);
    rerender(<Example max={12} />);
    expect(heights(container)).toEqual(['50%', '25%', undefined]);
    for (const max of [3, 0, -1, NaN, Infinity]) {
      rerender(<Example max={max} />);
      expect(heights(container)).toEqual(['100%', '50%', undefined]);
    }
  });

  it('a value that cannot be drawn counts as zero, and no data is no bars', () => {
    const bad = [-2, NaN, Infinity, 4].map((value) => ({ label: 'A', value, valueText: '-' }));
    const { container, rerender } = render(<Example data={bad} />);
    expect(heights(container)).toEqual([undefined, undefined, undefined, '100%']);
    rerender(<Example data={bad.slice(0, 2)} />);
    expect(heights(container)).toEqual([undefined, undefined]);
    rerender(<Example data={[]} />);
    expect(screen.getByRole('figure', { name: 'Sleep' })).toBeEmptyDOMElement();
  });

  it('with many bars, shows only some of the names, and all of them are read', () => {
    const many = Array.from({ length: 31 }, (_, day) => ({
      label: `${day + 1}`,
      value: day,
      valueText: `${day} h`,
    }));
    render(<Example data={many} />);
    const terms = screen.getAllByRole('term');
    expect(terms.map((term) => term.textContent)).toEqual(many.map(({ label }) => label));
    const shown = terms.filter((term) => !term.querySelector('.azio-visually-hidden'));
    expect(shown.map((term) => term.textContent)).toEqual([
      '1',
      '4',
      '7',
      '10',
      '13',
      '16',
      '19',
      '22',
      '25',
      '28',
      '31',
    ]);
  });

  it('hidden values are still read', () => {
    render(<Example hideValues />);
    expect(screen.getAllByRole('definition')[0]).toHaveTextContent('6h');
  });
});
