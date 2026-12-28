import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { StatusIcon } from './StatusIcon.js';
import '../../styles/tone.css';
import './Alert.css';

export type AlertVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface AlertProps extends ComponentPropsWithRef<'div'> {
  /** Sets the color and the icon. The text has to make sense without them. */
  variant?: AlertVariant;
}

/**
 * Highlighted message that stays on the page, next to the content it refers to.
 *
 * By default, screen readers do not announce it: that is right when it comes with the page. If it
 * appears after an action, pass `role="alert"` for an urgent problem. For the rest, render the
 * Alert inside an element with `role="status"` that was already on the page.
 *
 * For form errors, use `FieldError` and `ErrorSummary`.
 *
 * ```tsx
 * <Alert variant="warning">
 *   <AlertTitle>Your plan expires tomorrow</AlertTitle>
 *   Renew to keep your access to reports.
 * </Alert>
 * ```
 */
export function Alert({ variant = 'neutral', className, children, ...props }: AlertProps) {
  return (
    <div {...props} className={cx('azio-tone azio-alert', className)} data-variant={variant}>
      <StatusIcon variant={variant} className="azio-alert__icon" />
      <div className="azio-alert__content">{children}</div>
    </div>
  );
}

export type AlertTitleProps = ComponentPropsWithRef<'p'>;

/** Optional title. It is not a heading, so it does not change the heading structure of the page. */
export function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <p {...props} className={cx('azio-alert-title', className)} />;
}
