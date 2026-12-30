import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './Separator.css';

export interface SeparatorProps extends Omit<ComponentPropsWithRef<'div'>, 'role'> {
  /** `vertical` separates items side by side: use it in a flex or grid row. */
  orientation?: 'horizontal' | 'vertical';
  /** The line is only visual, and the screen reader skips it. Use it when titles already separate. */
  decorative?: boolean;
}

/**
 * Line between two groups of content. A short text, such as "or", goes in the middle of a horizontal
 * one. It has no margin: the space comes from the `gap` of the layout.
 *
 * ```tsx
 * <Separator />
 * <Separator>or</Separator>
 * ```
 */
export function Separator({
  orientation = 'horizontal',
  decorative = false,
  className,
  children,
  ...props
}: SeparatorProps) {
  const hasText = children !== undefined && children !== null;
  // A screen reader does not read what is inside a `separator`: with text, the text is the separation.
  const role = hasText ? undefined : decorative ? 'none' : 'separator';

  return (
    <div
      {...props}
      role={role}
      aria-orientation={role === 'separator' ? orientation : undefined}
      className={cx('azio-separator', className)}
      data-orientation={orientation}
      data-text={hasText || undefined}
    >
      {children}
    </div>
  );
}
