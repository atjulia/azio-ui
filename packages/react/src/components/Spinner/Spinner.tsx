import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './Spinner.css';

export interface SpinnerProps extends Omit<ComponentPropsWithRef<'svg'>, 'children'> {
  /**
   * What is loading, such as "Loading orders". Required in practice when there is no visible text
   * beside it; with text, omit it, so screen readers do not repeat it.
   */
  label?: string;
}

/**
 * Indicates a short wait of unknown duration. Size and color follow the surrounding text: to change
 * them, use `font-size` and `color`.
 *
 * It announces nothing on its own. To tell screen readers, put it with some text inside an element
 * with `role="status"` that was already on the page.
 */
export function Spinner({ label, className, ...props }: SpinnerProps) {
  const accessibility = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  return (
    <svg
      {...props}
      {...accessibility}
      className={cx('azio-spinner', className)}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle className="azio-spinner__track" cx="8" cy="8" r="6" />
      <path d="M14 8a6 6 0 0 0-6-6" />
    </svg>
  );
}
