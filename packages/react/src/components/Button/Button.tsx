import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { cx } from '../../utils/cx.js';
import { Spinner } from '../Spinner/Spinner.js';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /**
   * Visual emphasis.
   * - `primary`: the main action of the context. Use at most one per region.
   * - `secondary`: alternative actions.
   * - `ghost`: low-emphasis actions, as in toolbars.
   * - `danger`: a destructive main action, such as confirming a deletion. The button text has to
   *   say what happens: color alone does not inform.
   */
  variant?: ButtonVariant;
  /** Height and spacing. Every size meets the minimum touch target of WCAG 2.2. */
  size?: ButtonSize;
  /**
   * The action is in progress: shows a Spinner in place of the content and ignores clicks and form
   * submissions. The button keeps its width, its accessible name and, unlike `disabled`, focus.
   * Screen readers are not told the result: announce it in an element with `role="status"`.
   */
  loading?: boolean;
}

/** Also cancels form submission, including the one triggered by Enter in a field. */
function ignoreClick(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/**
 * Triggers an action. To navigate, use a link: buttons and links have different semantics
 * for screen readers and the keyboard.
 *
 * `type` is `"button"` by default (the HTML default, `"submit"`, causes accidental form
 * submissions). Pass `type="submit"` explicitly when that is what you need.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      // Only while loading: without a function of its own, Button can come from a Server Component.
      {...(loading && { 'aria-disabled': true, onClick: ignoreClick })}
      type={type}
      className={cx('azio-button', className)}
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
    >
      {children}
      {loading && <Spinner className="azio-button__spinner" />}
    </button>
  );
}
