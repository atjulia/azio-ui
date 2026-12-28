import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './IconTile.css';

export interface IconTileProps extends Omit<ComponentPropsWithRef<'span'>, 'color'> {
  color?: CategoryColor;
  size?: 'sm' | 'md';
}

/**
 * An icon in a colored square, to recognize a subject at a glance. It is decorative: the text next to
 * it says what it is.
 *
 * ```tsx
 * <IconTile color="blue"><Rocket /></IconTile>
 * ```
 */
export function IconTile({ color, size = 'md', className, ...props }: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={cx('azio-category azio-icon-tile', className)}
      data-color={color}
      data-size={size}
    />
  );
}
