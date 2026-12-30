import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { StepProgress } from './StepProgress.js';

const dots = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.azio-step-progress__dot')).map(
    (dot) => dot.dataset['state'],
  );

describe('StepProgress', () => {
  it('one dot per step and one for the end, according to the progress', () => {
    const { container } = render(
      <StepProgress
        steps={[
          { total: 3, done: 3 },
          { total: 5, done: 0, active: true },
          { total: 4, done: 1 },
          { total: 2, done: 0 },
        ]}
      />,
    );
    expect(dots(container)).toEqual(['done', 'active', 'active', undefined, undefined]);
  });

  it('all done, even with a value above the total', () => {
    const { container } = render(<StepProgress steps={[{ total: 2, done: 5 }]} />);
    expect(dots(container)).toEqual(['done', 'done']);
  });

  it.each([{ steps: [] }, { steps: [{ total: 0, done: 0 }] }])(
    'with no steps or an empty step, nothing shows as done',
    ({ steps }) => {
      const { container } = render(<StepProgress steps={steps} />);
      expect(container.querySelector('[data-state]')).toBeNull();
    },
  );

  it('with a label, it is an image with a name; without it, the screen reader ignores it', async () => {
    const steps = [{ total: 2, done: 1 }];
    const { container, rerender } = render(<StepProgress steps={steps} label="1 of 2 tasks" />);
    expect(screen.getByRole('img', { name: '1 of 2 tasks' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    rerender(<StepProgress steps={steps} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('passes on className and attributes', () => {
    render(<StepProgress steps={[]} className="custom" data-testid="line" color="teal" />);
    expect(screen.getByTestId('line')).toHaveClass('azio-step-progress', 'custom');
    expect(screen.getByTestId('line')).toHaveAttribute('data-color', 'teal');
  });

  it('with numbers that make no sense, nothing shows as done', () => {
    const { container } = render(
      <StepProgress
        steps={[
          { total: NaN, done: NaN },
          { total: 2, done: -1 },
        ]}
      />,
    );
    expect(container.querySelector('[data-state]')).toBeNull();
    expect(container.innerHTML).not.toContain('NaN');
  });
});
