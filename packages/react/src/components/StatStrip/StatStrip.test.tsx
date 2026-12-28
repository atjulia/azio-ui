import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Stat, StatStrip } from './StatStrip.js';

describe('StatStrip', () => {
  it('ties each value to its label', () => {
    render(
      <StatStrip>
        <Stat label="Tasks" description="4 this week" icon={<svg />}>
          12
        </Stat>
      </StatStrip>,
    );
    expect(screen.getByRole('term')).toHaveTextContent('Tasks');
    expect(screen.getAllByRole('definition').map((node) => node.textContent)).toEqual([
      '12',
      '4 this week',
    ]);
  });

  it('forwards ref, className and attributes', () => {
    const strip = createRef<HTMLDivElement>();
    const stat = createRef<HTMLDivElement>();
    render(
      <StatStrip ref={strip} className="mine" id="s">
        <Stat ref={stat} className="yours" id="t" label="A">
          1
        </Stat>
      </StatStrip>,
    );
    expect(strip.current).toHaveClass('azio-stat-strip', 'mine');
    expect(strip.current).toHaveAttribute('id', 's');
    expect(stat.current).toHaveClass('azio-stat', 'yours');
    expect(stat.current).toHaveAttribute('id', 't');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <StatStrip>
        <Stat label="Tasks">12</Stat>
        <Stat label="Deadline">Mar 12</Stat>
      </StatStrip>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
