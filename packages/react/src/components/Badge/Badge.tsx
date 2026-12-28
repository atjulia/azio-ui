import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import '../../styles/tone.css';
import './Badge.css';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'color'> {
  /** Reinforces the meaning of the text. Color alone does not inform: write "Overdue", not "3". */
  variant?: BadgeVariant;
  /** Color of a subject, for a tag. It says nothing about status, so it replaces `variant`. */
  color?: CategoryColor;
}

/**
 * Status or category of an item, in one or two words, with or without an icon before them. It is not
 * interactive: for an action, use `Button`; to filter, `FilterChip`.
 */
export function Badge({ variant = 'neutral', color, className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cx('azio-tone azio-category azio-badge', className)}
      data-variant={color ? undefined : variant}
      data-color={color}
    />
  );
}
