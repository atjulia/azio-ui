import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { clamp } from '../../utils/clamp.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './StepProgress.css';

export interface ProgressStep {
  /** Size of the step, in any unit. Its stretch of the line is proportional. */
  total: number;
  done: number;
  /** Highlights a step that has started but has nothing done yet. */
  active?: boolean;
}

export interface StepProgressProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'color' | 'role' | 'aria-label' | 'aria-hidden'
> {
  steps: readonly ProgressStep[];
  /**
   * The progress in words, such as "4 of 14 tasks". Leave it out only if that text is already next to
   * it: without it, the screen reader ignores the line.
   */
  label?: string;
  /** Without it, uses the color of what surrounds it, such as `KanbanCard`, or the accent color. */
  color?: CategoryColor;
}

const isDone = ({ done, total }: ProgressStep) => total > 0 && done >= total;

/**
 * Progress split into steps: a dot at the start of each one and another at the end. It only shows, it
 * does not navigate between steps.
 *
 * ```tsx
 * <StepProgress label="4 of 6 tasks" steps={[{ total: 3, done: 3 }, { total: 3, done: 1 }]} />
 * ```
 */
export function StepProgress({ steps, label, color, className, ...props }: StepProgressProps) {
  return (
    <div
      {...props}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className={cx('azio-category azio-step-progress', className)}
      data-color={color}
    >
      {steps.map((step, index) => {
        const total = clamp(step.total, Infinity);
        const done = clamp(step.done, total);
        const state = isDone(step) ? 'done' : done > 0 || step.active ? 'active' : undefined;
        return (
          // Steps have no identity of their own: the position is what tells them apart.
          <span key={index} className="azio-step-progress__step" style={{ flexGrow: total }}>
            <span className="azio-step-progress__dot" data-state={state} />
            <span className="azio-step-progress__line">
              {done > 0 && <span className="azio-step-progress__done" style={{ flexGrow: done }} />}
              {done < total && (
                <span className="azio-step-progress__rest" style={{ flexGrow: total - done }} />
              )}
            </span>
          </span>
        );
      })}
      <span
        className="azio-step-progress__dot"
        data-state={steps.length > 0 && steps.every(isDone) ? 'done' : undefined}
      />
    </div>
  );
}
