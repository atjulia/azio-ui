import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { ProgressRings } from './ProgressRings.js';
import type { ProgressRingsProps } from './ProgressRings.js';

const data = [
  { label: 'Move', value: 300, max: 600, valueText: '300 kcal' },
  { label: 'Exercise', value: 45, max: 30, valueText: '45 min' },
  { label: 'Stand', value: 0, valueText: '0%' },
];
const Example = (props: Partial<ProgressRingsProps>) => (
  <ProgressRings label="Activity" data={data} {...props} />
);
const fills = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('.azio-chart__mark'), (mark) =>
    mark.querySelector('.azio-ring-chart__fill'),
  );

describe('ProgressRings', () => {
  it('has a name, and each value goes with its label', async () => {
    const { container } = render(<Example />);
    expect(screen.getByRole('figure', { name: 'Activity' })).toHaveTextContent(
      'Move300 kcalExercise45 minStand0%',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('half is half with the round ends, more than the goal is complete, and zero is empty', () => {
    const { container } = render(<Example />);
    const [half, over, zero] = fills(container);
    const cap = (10 / (2 * Math.PI * 45)) * 100;
    expect(parseFloat(half!.getAttribute('stroke-dasharray')!)).toBeCloseTo(50 - cap);
    expect(over).toHaveAttribute('stroke-dasharray', '100 200');
    expect(zero).toBeNull();
  });

  it.each([1, 3, 4, 6])('%d rings fit, without touching each other', (count) => {
    const { container } = render(
      <Example
        data={Array.from({ length: count }, (_, index) => ({ ...data[0]!, label: `${index}` }))}
      />,
    );
    const rings = Array.from(container.querySelectorAll('.azio-ring-chart__track'), (ring) => ({
      radius: Number(ring.getAttribute('r')),
      half: Number(ring.getAttribute('stroke-width')) / 2,
    }));
    expect(rings).toHaveLength(count);
    expect(rings[0]!.radius + rings[0]!.half).toBeCloseTo(50);
    rings.slice(1).forEach(({ radius, half }, index) => {
      expect(radius + half).toBeLessThan(rings[index]!.radius - half);
    });
    expect(rings.at(-1)!.radius - rings.at(-1)!.half).toBeGreaterThan(0);
  });

  it.each([1, 2, 3, 4])('%d rings leave room for what goes in the middle', (count) => {
    const many = Array.from({ length: count }, (_, index) => ({ ...data[0]!, label: `${index}` }));
    const { container } = render(<Example data={many}>50%</Example>);
    const last = Array.from(container.querySelectorAll('.azio-ring-chart__track')).at(-1)!;
    const hole = 2 * Number(last.getAttribute('r')) - Number(last.getAttribute('stroke-width'));
    expect(hole).toBeGreaterThanOrEqual(43.9);
  });
});
