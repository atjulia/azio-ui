import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { BarChart } from './BarChart.js';
import type { BarChartProps } from './BarChart.js';

const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, day) => ({
  label,
  value: day + 1,
  valueText: `${day + 1}h30`,
}));
const Example = ({ width, ...props }: Partial<BarChartProps> & { width: number }) => (
  <div style={{ inlineSize: width, marginInline: '4rem' }}>
    <BarChart label="Sleep" data={week} {...props} />
  </div>
);

const columns = () => Array.from(document.querySelectorAll('.azio-bar-chart__column'));
const text = (index: number) =>
  columns()[index]!.querySelector<HTMLElement>('.azio-bar-chart__tip')!;
/** Whether it is inside the line where the values show, or over it. */
const isShown = (element: HTMLElement) => {
  const line = element.closest('.azio-bar-chart__value')!;
  if (getComputedStyle(line).overflow === 'visible') return true;
  const { top, bottom } = element.getBoundingClientRect();
  const { top: start, bottom: end } = line.getBoundingClientRect();
  return top >= start - 1 && bottom <= end + 1;
};

describe('BarChart in the browser', () => {
  it('shows the values where they fit, and otherwise only the one under the pointer', async () => {
    const { rerender } = render(<Example width={400} />);
    expect(week.map((_, index) => isShown(text(index)))).toEqual(week.map(() => true));

    rerender(<Example width={180} />);
    expect(week.map((_, index) => isShown(text(index)))).toEqual(week.map(() => false));
    await userEvent.hover(columns()[2]!);
    expect(week.map((_, index) => isShown(text(index)))).toEqual(
      week.map((_, index) => index === 2),
    );
    // Centered over the bar, even though it is wider.
    const tip = text(2).getBoundingClientRect();
    const bar = columns()[2]!.getBoundingClientRect();
    expect(tip.width).toBeGreaterThan(bar.width);
    expect(Math.abs(tip.left + tip.width / 2 - (bar.left + bar.width / 2))).toBeLessThan(1);
  });

  it('with `hideValues`, they also wait for the pointer, and take no room', async () => {
    render(<Example width={400} hideValues />);
    expect(isShown(text(0))).toBe(false);
    await userEvent.hover(columns()[0]!);
    expect(isShown(text(0))).toBe(true);
    expect(text(0)).toBeVisible();
  });

  it('the bars have the same width, whatever the names, and start from the same line', () => {
    const data = [...week, { label: 'A much longer name', value: 0.01, valueText: '1' }];
    render(<Example width={400} data={data} />);
    const tracks = Array.from(document.querySelectorAll('.azio-bar-chart__track'), (track) =>
      track.getBoundingClientRect(),
    );
    expect(new Set(tracks.map(({ width }) => Math.round(width))).size).toBe(1);
    expect(new Set(tracks.map(({ bottom }) => Math.round(bottom))).size).toBe(1);
    // Almost nothing still shows.
    const last = columns().at(-1)!.querySelector('.azio-bar-chart__fill')!;
    expect(last.getBoundingClientRect().height).toBeGreaterThanOrEqual(4);
  });

  it.each(['ltr', 'rtl'])(
    'long names are cut, and show whole inside the chart (%s)',
    async (dir) => {
      document.documentElement.dir = dir;
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'];
      render(
        <Example
          width={260}
          data={[...months, 'September', 'October', 'November', 'December'].map((label) => ({
            label,
            value: 1,
            valueText: 'R$ 12,345.67',
          }))}
        />,
      );
      const names = Array.from(document.querySelectorAll('.azio-bar-chart__label-text'), (name) =>
        name.getBoundingClientRect(),
      ).sort((a, b) => a.left - b.left);
      names.slice(1).forEach(({ left }, index) => {
        expect(left).toBeGreaterThanOrEqual(names[index]!.right);
      });

      const chart = screen.getByRole('figure').getBoundingClientRect();
      for (const index of [0, 1, 6, 11]) {
        await userEvent.hover(columns()[index]!);
        const tip = text(index).getBoundingClientRect();
        expect(text(index).textContent).toMatch(/^[A-Z][a-z]+: R\$ 12,345\.67$/);
        // At most half of the space between two bars.
        expect(tip.left).toBeGreaterThanOrEqual(chart.left - 6);
        expect(tip.right).toBeLessThanOrEqual(chart.right + 6);
      }
    },
  );

  it('goes from right to left with the text', () => {
    document.documentElement.dir = 'rtl';
    render(<Example width={400} />);
    const [first, second] = columns().map((column) => column.getBoundingClientRect().left);
    expect(first).toBeGreaterThan(second!);
    expect(screen.getByRole('figure', { name: 'Sleep' })).toBeVisible();
  });
});
