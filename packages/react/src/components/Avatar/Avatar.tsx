'use client';

import { useState } from 'react';
import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './Avatar.css';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'color'> {
  /** Who or what it stands for. Read by the screen reader, and the source of the initials. */
  name: string;
  /** Picture. The initials show while it loads, or if it fails. */
  src?: string | undefined;
  size?: AvatarSize;
  /** Color behind the initials. */
  color?: CategoryColor;
}

/** The first letter of the first and of the last word, without symbols, as in "(Ana) - Souza". */
function initialsOf(name: string) {
  const letters = name
    .normalize('NFC')
    .split(/\s+/)
    .flatMap((word) => word.match(/[\p{L}\p{N}]/u) ?? []);
  return [letters[0], letters.length > 1 && letters.at(-1)]
    .filter(Boolean)
    .join('')
    .toLocaleUpperCase();
}

/**
 * Picture or initials of a person, team or company. When the name is written next to it, pass
 * `aria-hidden` so that it is not read twice.
 *
 * ```tsx
 * <Avatar name="Ana Souza" src="/ana.jpg" />
 * ```
 */
export function Avatar({ name, src, size = 'md', color, className, ...props }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();

  return (
    <span
      // Without a name, there is nothing to read.
      {...(name.trim() ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })}
      {...props}
      className={cx('azio-category azio-avatar', className)}
      data-size={size}
      data-color={color}
    >
      {initialsOf(name)}
      {src && src !== failedSrc && (
        <img
          ref={(image) => {
            // Failed before React was listening, when the page came from the server.
            if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
          }}
          className="azio-avatar__image"
          src={src}
          alt=""
          onError={() => setFailedSrc(src)}
        />
      )}
    </span>
  );
}
