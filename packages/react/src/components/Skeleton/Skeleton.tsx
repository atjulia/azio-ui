import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './Skeleton.css';

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** `text` has the height of a line of text; `circle` and `block`, the size given in `style`. */
  shape?: 'text' | 'circle' | 'block';
}

/**
 * Outline of what is loading, in the place and size it will have. The screen reader ignores it: put
 * `aria-busy` on the region and say that it is loading in an element with `role="status"`.
 *
 * ```tsx
 * <Skeleton style={{ inlineSize: '60%' }} />
 * <Skeleton shape="circle" style={{ inlineSize: 32 }} />
 * ```
 */
export function Skeleton({ shape = 'text', className, ...props }: SkeletonProps) {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cx('azio-skeleton', className)}
      data-shape={shape}
    />
  );
}
