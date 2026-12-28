import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './Kbd.css';

export type KbdProps = ComponentPropsWithRef<'kbd'>;

/** A key, or keys pressed together: `<Kbd>⌘K</Kbd>`. */
export function Kbd({ className, ...props }: KbdProps) {
  return <kbd {...props} className={cx('azio-kbd', className)} />;
}
