import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { DonutChart } from './DonutChart.js';
import type { DonutChartProps } from './DonutChart.js';

const data = [
  { label: 'Photos', value: 48, valueText: '48 GB' },
  { label: 'Apps', value: 24, valueText: '24 GB' },
  { label: 'Music', value: 0, valueText: '0 GB' },
];
const Example = (props: Partial<DonutChartProps>) => (
  <DonutChart label="Storage" data={data} {...props} />
);
const marks = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<SVGGElement>('.azio-chart__mark'));
const rows = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('dl > div'));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('DonutChart', () => {
  it.each(['list', 'cards', 'hidden'] as const)(
    'with the legend as %s, the name and every value are read once',
    async (legend) => {
      const { container } = render(<Example legend={legend}>72 GB</Example>);
      const figure = screen.getByRole('figure', { name: 'Storage' });
      expect(figure).toHaveTextContent('72 GBPhotos48 GBApps24 GBMusic0 GB');
      expect(await axeViolations(container)).toEqual([]);
    },
  );

  it('draws one arc for each part, and none for zero', () => {
    const { container } = render(<Example />);
    expect(marks(container).map((mark) => mark.childElementCount)).toEqual([1, 1, 0]);
  });

  it('gives a color to each part, the same in the drawing and in the legend', () => {
    const colored = data.map((item, index) => (index === 1 ? { ...item, color: 'cyan' } : item));
    const { container } = render(<Example data={colored as typeof data} />);
    const colors = ['blue', 'cyan', 'orange'];
    expect(marks(container).map((mark) => mark.dataset['color'])).toEqual(colors);
    expect(rows(container).map((row) => row.dataset['color'])).toEqual(colors);
  });

  it('the pointer over a part or its name puts the others in the background', () => {
    const { container } = render(<Example />);
    const dimmed = () => marks(container).map((mark) => 'dimmed' in mark.dataset);
    fireEvent.pointerEnter(rows(container)[1]!);
    expect(dimmed()).toEqual([true, false, true]);
    fireEvent.pointerLeave(rows(container)[1]!);
    expect(dimmed()).toEqual([false, false, false]);
    fireEvent.pointerEnter(marks(container)[0]!);
    expect(dimmed()).toEqual([false, true, true]);
  });

  it('no part stays in the background when the one under the pointer goes away', () => {
    const { container, rerender } = render(<Example />);
    fireEvent.pointerEnter(rows(container)[2]!);
    expect(container.querySelectorAll('[data-dimmed]')).toHaveLength(4);
    rerender(<Example data={data.slice(0, 2)} />);
    expect(container.querySelectorAll('[data-dimmed]')).toHaveLength(0);
    rerender(<Example />);
    expect(container.querySelectorAll('[data-dimmed]')).toHaveLength(0);
  });

  it('without data, is only the empty circle', () => {
    const { container } = render(<Example data={[]} />);
    expect(marks(container)).toEqual([]);
    expect(container.querySelector('dl')).toBeNull();
  });

  it('warns when there are more parts than colors', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const many = (length: number) =>
      Array.from({ length }, (_, index) => ({ label: `${index}`, value: 1, valueText: '1' }));
    const { rerender } = render(<Example data={many(6)} />);
    expect(warn).not.toHaveBeenCalled();
    rerender(<Example data={many(7)} />);
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('6 items, and got 7'));
  });
});
