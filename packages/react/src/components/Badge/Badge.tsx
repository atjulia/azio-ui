import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import '../../styles/tone.css';
import './Badge.css';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Reinforces the meaning of the text. Color alone does not inform: write "Overdue", not "3". */
  variant?: BadgeVariant;
}

/**
 * Status or category of an item, in one or two words. It is not interactive: for an action, use
 * `Button`.
 */
export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span {...props} className={cx('azio-tone azio-badge', className)} data-variant={variant} />
  );
}
